import "server-only";
import { dirname, join, sep } from "node:path";
import ts from "typescript";
import type {
  ComponentEntry,
  ExportDoc,
  ExportKind,
  ExportMember,
  ExportShape,
  PropDoc,
  SlotDoc,
} from "@/lib/types";
import {
  COMPONENTS,
  getComponentSourcePath,
  REGISTRY_DIR,
} from "@/lib/server/data/registry.data";

/* Adire's source, read with the site's own tsconfig, whose paths point Adire's imports at it. */
const SITE_DIR = process.cwd();
/* TypeScript reports file names with forward slashes on every platform. */
const toPosixDir = (path: string) => `${path.split(sep).join("/")}/`;
const ADIRE_SOURCE = toPosixDir(join(REGISTRY_DIR, "src"));

/* One program over the whole registry, built once per build process and shared by every page. */
let program: ts.Program | null = null;

function getProgram(): ts.Program {
  if (program) return program;
  const configPath = join(SITE_DIR, "tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    dirname(configPath),
  );
  /* Every component, since the site's own files import only some of them. */
  const components = COMPONENTS.map(getComponentSourcePath);
  program = ts.createProgram({
    rootNames: [...parsed.fileNames, ...components],
    options: parsed.options,
  });
  return program;
}

function getSourceFile(entry: ComponentEntry): ts.SourceFile | null {
  return getProgram().getSourceFile(getComponentSourcePath(entry)) ?? null;
}

/* A default set somewhere other than the component's destructuring, written as a JSDoc `@default` tag. */
function defaultTagOf(
  symbol: ts.Symbol,
  checker: ts.TypeChecker,
): string | undefined {
  const tag = symbol
    .getJsDocTags(checker)
    .find((entry) => entry.name === "default");
  const text = tag?.text ? ts.displayPartsToString(tag.text).trim() : "";
  return text || undefined;
}

function docOf(symbol: ts.Symbol, checker: ts.TypeChecker): string {
  return ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\s+/g, " ")
    .trim();
}

/* Props declared in Adire's source; the native element's attributes are summed up in one line instead. */
function isAdireDeclaration(declaration: ts.Declaration): boolean {
  const fileName = declaration.getSourceFile().fileName;
  return fileName.startsWith(ADIRE_SOURCE);
}

/** The defaults a component destructures its props with, as written in the source. */
function readDefaults(
  sourceFile: ts.SourceFile,
  componentName: string,
): Map<string, string> {
  const defaults = new Map<string, string>();
  const collect = (pattern: ts.ObjectBindingPattern) => {
    for (const element of pattern.elements) {
      const key = element.propertyName ?? element.name;
      if (element.initializer && ts.isIdentifier(key)) {
        /* `containerTone ?? "primary"` reads as its fallback, the value a reader sees. */
        const text = element.initializer.getText(sourceFile);
        defaults.set(key.text, text.split("??").at(-1)?.trim() ?? text);
      }
    }
  };
  const visitBody = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name))
      collect(node.name);
    ts.forEachChild(node, visitBody);
  };
  ts.forEachChild(sourceFile, (node) => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === componentName) {
      const first = node.parameters[0];
      if (first && ts.isObjectBindingPattern(first.name)) collect(first.name);
      if (node.body) visitBody(node.body);
    }
  });
  return defaults;
}

/* A named set of a few words reads better spelled out: "sm" | "md" | "lg", not ButtonSize. */
const MAX_SPELLED_OUT = 7;

/** The words of a `(typeof WORDS)[number]` or `"a" | "b"` type, in the order the source writes them. */
function writtenWords(
  node: ts.TypeNode,
  checker: ts.TypeChecker,
): string[] | null {
  if (ts.isUnionTypeNode(node)) {
    const words = node.types.map((member) =>
      ts.isLiteralTypeNode(member) && ts.isStringLiteral(member.literal)
        ? JSON.stringify(member.literal.text)
        : null,
    );
    return words.includes(null) ? null : words.filter((word) => word !== null);
  }
  if (ts.isTypeReferenceNode(node)) {
    const symbol = checker.getSymbolAtLocation(node.typeName);
    const target =
      symbol && symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    const alias = target?.declarations?.find(ts.isTypeAliasDeclaration);
    return alias ? writtenWords(alias.type, checker) : null;
  }
  const queried = ts.isIndexedAccessTypeNode(node)
    ? ts.isParenthesizedTypeNode(node.objectType)
      ? node.objectType.type
      : node.objectType
    : null;
  if (
    queried &&
    ts.isTypeQueryNode(queried) &&
    ts.isIdentifier(queried.exprName)
  ) {
    const symbol = checker.getSymbolAtLocation(queried.exprName);
    const target =
      symbol && symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    const variable = target?.declarations?.find(ts.isVariableDeclaration);
    let value = variable?.initializer;
    while (
      value &&
      (ts.isAsExpression(value) || ts.isSatisfiesExpression(value))
    )
      value = value.expression;
    if (!value || !ts.isArrayLiteralExpression(value)) return null;
    const words = value.elements.map((element) =>
      ts.isStringLiteral(element) ? JSON.stringify(element.text) : null,
    );
    return words.includes(null) ? null : words.filter((word) => word !== null);
  }
  return null;
}

function expandLiterals(
  node: ts.TypeNode,
  checker: ts.TypeChecker,
): string | null {
  if (!ts.isTypeReferenceNode(node)) return null;
  const words = writtenWords(node, checker);
  return words && words.length <= MAX_SPELLED_OUT ? words.join(" | ") : null;
}

/* A branch that declares a prop as `undefined` is saying the prop isn't part of it. */
function isAbsentInBranch(symbol: ts.Symbol, checker: ts.TypeChecker): boolean {
  const declaration = symbol.declarations?.[0];
  if (!declaration) return false;
  const type = checker.getNonNullableType(
    checker.getTypeOfSymbolAtLocation(symbol, declaration),
  );
  return (type.flags & ts.TypeFlags.Never) !== 0;
}

function typeText(symbol: ts.Symbol, checker: ts.TypeChecker): string {
  /* Adire's own declaration first: `href: string` on the link, not the anchor's optional one. */
  const declaration =
    symbol.declarations?.find(isAdireDeclaration) ?? symbol.declarations?.[0];
  if (
    declaration &&
    (ts.isPropertySignature(declaration) ||
      ts.isPropertyDeclaration(declaration)) &&
    declaration.type
  ) {
    const written = declaration.type.getText().replace(/\s+/g, " ");
    return expandLiterals(declaration.type, checker) ?? written;
  }
  const type = declaration
    ? checker.getTypeOfSymbolAtLocation(symbol, declaration)
    : checker.getDeclaredTypeOfSymbol(symbol);
  return checker.typeToString(checker.getNonNullableType(type));
}

/** Every prop a component declares itself, from its `<Name>Props` type, with the defaults its function sets. */
export function getProps(
  entry: ComponentEntry,
  componentName = entry.title,
): PropDoc[] {
  const sourceFile = getSourceFile(entry);
  if (!sourceFile) return [];
  const checker = getProgram().getTypeChecker();
  const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
  const propsSymbol = moduleSymbol
    ? checker
        .getExportsOfModule(moduleSymbol)
        .find((symbol) => symbol.name === `${componentName}Props`)
    : undefined;
  if (!propsSymbol) return [];

  const propsType = checker.getDeclaredTypeOfSymbol(propsSymbol);
  /* A union of shapes (a button or a link) is read branch by branch, so props only one branch has still appear. */
  const branches = propsType.isUnion() ? propsType.types : [propsType];
  const defaults = readDefaults(sourceFile, componentName);
  const props = new Map<string, PropDoc>();
  for (const branch of branches) {
    for (const symbol of checker.getPropertiesOfType(branch)) {
      if (props.has(symbol.name) || isAbsentInBranch(symbol, checker)) continue;
      const declarations = symbol.declarations ?? [];
      if (!declarations.some(isAdireDeclaration)) continue;
      /* Required only when every shape needs it: `href` is the link's, not the button's. */
      const isRequired = branches.every((candidate) => {
        const found = checker.getPropertyOfType(candidate, symbol.name);
        return (
          found !== undefined && (found.flags & ts.SymbolFlags.Optional) === 0
        );
      });
      props.set(symbol.name, {
        name: symbol.name,
        type: typeText(symbol, checker),
        defaultValue:
          defaults.get(symbol.name) ?? defaultTagOf(symbol, checker) ?? null,
        required: isRequired,
        description: docOf(symbol, checker),
      });
    }
  }
  /* children last, as the design orders the table: the style props lead. */
  return [...props.values()].sort(
    (a, b) => Number(a.name === "children") - Number(b.name === "children"),
  );
}

/** The native elements a component's props spread onto, from each `ComponentProps<"tag">` its `<Name>Props` type uses, in source order. */
export function getRootElements(
  entry: ComponentEntry,
  componentName = entry.title,
): string[] {
  const sourceFile = getSourceFile(entry);
  if (!sourceFile) return [];
  const elements: string[] = [];
  const visited = new Set<string>();
  /* `HTMLAttributes<HTMLElement>` or `ComponentProps<typeof Drawer>` names no one element, so the page stays general. */
  let isUnknown = false;
  /* Follows the file's own types (ButtonCommonProps) but stops at React's, so only the props type's own tags count. */
  const visitType = (name: string) => {
    if (visited.has(name)) return;
    visited.add(name);
    ts.forEachChild(sourceFile, (node) => {
      if (
        (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
        node.name.text === name
      )
        walk(node);
    });
  };
  const reference = (
    name: string,
    typeArguments: ts.NodeArray<ts.TypeNode> | undefined,
  ) => {
    const [argument] = typeArguments ?? [];
    if (/Attributes$/.test(name)) isUnknown = true;
    if (!/^ComponentProps(WithRef|WithoutRef)?$/.test(name))
      return visitType(name);
    if (
      !argument ||
      !ts.isLiteralTypeNode(argument) ||
      !ts.isStringLiteral(argument.literal)
    ) {
      isUnknown = true;
      return;
    }
    if (!elements.includes(argument.literal.text))
      elements.push(argument.literal.text);
  };
  const walk = (node: ts.Node) => {
    if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName))
      reference(node.typeName.text, node.typeArguments);
    if (
      ts.isExpressionWithTypeArguments(node) &&
      ts.isIdentifier(node.expression)
    )
      reference(node.expression.text, node.typeArguments);
    ts.forEachChild(node, walk);
  };
  visitType(`${componentName}Props`);
  return isUnknown ? [] : elements;
}

function kindOf(symbol: ts.Symbol, sourceFile: ts.SourceFile): ExportKind {
  const declaration = symbol.declarations?.[0];
  if (!declaration) return "constant";
  if (
    ts.isInterfaceDeclaration(declaration) ||
    ts.isTypeAliasDeclaration(declaration)
  )
    return "type";
  if (ts.isFunctionDeclaration(declaration))
    return /^[A-Z]/.test(symbol.name) ? "component" : "function";
  if (ts.isVariableDeclaration(declaration)) {
    const initializer = declaration.initializer?.getText(sourceFile) ?? "";
    if (/^createContext\b/.test(initializer)) return "context";
    if (
      declaration.initializer &&
      (ts.isArrowFunction(declaration.initializer) ||
        ts.isFunctionExpression(declaration.initializer))
    ) {
      return /^[A-Z]/.test(symbol.name) ? "component" : "function";
    }
  }
  return "constant";
}

const KIND_ORDER: Record<ExportKind, number> = {
  component: 0,
  function: 1,
  context: 2,
  constant: 3,
  type: 4,
};

/* Long initializers, such as a class map, read better as their type than as their source. */
const MAX_VALUE_LENGTH = 400;

/* Source as one tidy line: comments out, whitespace collapsed, no space or trailing comma inside brackets. */
const oneLine = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/,\s*([\])}])/g, "$1")
    .replace(/([[({])\s+/g, "$1")
    .replace(/\s+([\])}])/g, "$1")
    .trim();

/* A union of string or number literals, spelled out, however the alias builds it. */
function literalUnion(type: ts.Type, checker: ts.TypeChecker): string | null {
  if (!type.isUnion() || !type.types.every((member) => member.isLiteral()))
    return null;
  return type.types.map((member) => checker.typeToString(member)).join(" | ");
}

/* An object type's fields that Adire declares, so a native element's attributes stay out. */
function membersOf(type: ts.Type, checker: ts.TypeChecker): ExportMember[] {
  return checker
    .getPropertiesOfType(type)
    .filter((member) => (member.declarations ?? []).some(isAdireDeclaration))
    .map((member) => ({
      name: member.name,
      type: typeText(member, checker),
      optional: (member.flags & ts.SymbolFlags.Optional) !== 0,
      defaultValue: defaultTagOf(member, checker) ?? null,
      description: docOf(member, checker),
    }));
}

/** What an export looks like, read from its declaration. */
function shapeOf(
  symbol: ts.Symbol,
  kind: ExportKind,
  checker: ts.TypeChecker,
): ExportShape | null {
  const declaration = symbol.declarations?.[0];
  if (!declaration || kind === "component") return null;
  if (ts.isInterfaceDeclaration(declaration)) {
    const members = membersOf(checker.getDeclaredTypeOfSymbol(symbol), checker);
    return members.length > 0 ? { kind: "members", members } : null;
  }
  if (ts.isTypeAliasDeclaration(declaration)) {
    if (ts.isTypeLiteralNode(declaration.type)) {
      const members = membersOf(
        checker.getDeclaredTypeOfSymbol(symbol),
        checker,
      );
      if (members.length > 0) return { kind: "members", members };
    }
    const parameters = declaration.typeParameters
      ? `<${declaration.typeParameters.map((parameter) => parameter.getText()).join(", ")}>`
      : "";
    /* As written when the source spells it out, so the order matches the code. */
    const written = ts.isUnionTypeNode(declaration.type)
      ? null
      : expandLiterals(declaration.type, checker);
    const value =
      written ??
      (ts.isUnionTypeNode(declaration.type)
        ? null
        : literalUnion(checker.getDeclaredTypeOfSymbol(symbol), checker)) ??
      oneLine(declaration.type.getText()).replace(/^\|\s*/, "");
    return {
      kind: "code",
      code: `type ${symbol.name}${parameters} = ${value};`,
    };
  }
  if (ts.isFunctionDeclaration(declaration)) {
    const signature = checker.getSignatureFromDeclaration(declaration);
    return signature
      ? {
          kind: "code",
          code: oneLine(
            `function ${symbol.name}${checker.signatureToString(signature)}`,
          ),
        }
      : null;
  }
  if (ts.isVariableDeclaration(declaration)) {
    const initializer = declaration.initializer
      ? oneLine(declaration.initializer.getText())
      : "";
    const code =
      initializer && initializer.length <= MAX_VALUE_LENGTH
        ? `const ${symbol.name} = ${initializer};`
        : `const ${symbol.name}: ${checker.typeToString(
            checker.getTypeOfSymbolAtLocation(symbol, declaration),
          )};`;
    return { kind: "code", code };
  }
  return null;
}

/** Everything a component's file exports, components first, each with its doc comment's text. */
export function getExports(entry: ComponentEntry): ExportDoc[] {
  const sourceFile = getSourceFile(entry);
  if (!sourceFile) return [];
  const checker = getProgram().getTypeChecker();
  const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
  if (!moduleSymbol) return [];
  return checker
    .getExportsOfModule(moduleSymbol)
    .map((symbol) => {
      const target =
        symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol;
      const kind = kindOf(target, sourceFile);
      return {
        name: symbol.name,
        kind,
        description: docOf(target, checker),
        shape: shapeOf(target, kind, checker),
      };
    })
    .sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
}

/* A comment written just above an attribute, without its markers: the slot's description. */
function leadingComment(node: ts.Node, sourceFile: ts.SourceFile): string {
  const ranges = ts.getLeadingCommentRanges(sourceFile.text, node.pos) ?? [];
  const last = ranges.at(-1);
  if (!last) return "";
  return sourceFile.text
    .slice(last.pos, last.end)
    .replace(/^\/\*+|\*+\/$|^\/\//g, "")
    .replace(/^\s*\*\s?/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* The files a component re-exports parts from, such as DataTable's toolbar from data-table-shared. */
function reExportedFiles(sourceFile: ts.SourceFile): ts.SourceFile[] {
  return sourceFile.statements.flatMap((statement) => {
    if (
      !ts.isExportDeclaration(statement) ||
      !statement.moduleSpecifier ||
      !ts.isStringLiteral(statement.moduleSpecifier)
    )
      return [];
    const match = /^@\/ui\/(base|components)\/([a-z0-9-]+)$/.exec(
      statement.moduleSpecifier.text,
    );
    if (!match) return [];
    const ending = `/src/${match[1]}/${match[2]}.tsx`;
    const file = getProgram()
      .getSourceFiles()
      .find((candidate) =>
        candidate.fileName.split(sep).join("/").endsWith(ending),
      );
    return file ? [file] : [];
  });
}

/** Every `data-slot` in a component's file and the files it re-exports parts from, in source order. */
export function getSlots(entry: ComponentEntry): SlotDoc[] {
  const componentFile = getSourceFile(entry);
  if (!componentFile) return [];
  const slots = new Map<string, SlotDoc>();
  for (const sourceFile of [componentFile, ...reExportedFiles(componentFile)]) {
    /* The program parses without parent links, so the walk carries the element it's inside. */
    const walk = (node: ts.Node, tag: string) => {
      const element =
        ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)
          ? node.tagName.getText(sourceFile)
          : tag;
      if (
        ts.isJsxAttribute(node) &&
        node.name.getText(sourceFile) === "data-slot" &&
        node.initializer &&
        ts.isStringLiteral(node.initializer)
      ) {
        /* A slot can sit on more than one element, such as a link or a button: list each. */
        const name = /^[a-z]/.test(element) ? `<${element}>` : element;
        const found = slots.get(node.initializer.text);
        if (!found) {
          slots.set(node.initializer.text, {
            slot: node.initializer.text,
            element: name,
            description: leadingComment(node, sourceFile),
          });
        } else if (!found.element.split(" or ").includes(name)) {
          found.element = `${found.element} or ${name}`;
          found.description ||= leadingComment(node, sourceFile);
        }
      }
      ts.forEachChild(node, (child) => walk(child, element));
    };
    walk(sourceFile, "");
  }
  return [...slots.values()];
}
