// Writes r/docs/<item>.json (and r/firebase/docs/) for Adire UI's MCP server: each component's
// props, its parts to style, its stories and what each shows, and each hook, helper, and shared word set.
// Read from the source with the TypeScript compiler, so an answer can't drift from the code.
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { exampleCode, exampleSetup } from "./example-code.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/* Each manifest and the folder its docs go in, beside that manifest's built items. */
export const DOCS_BUILDS = [
  { manifest: "registry.json", out: "r/docs" },
  { manifest: "firebase/registry.json", out: "r/firebase/docs" },
];

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const isSource = (path) =>
  /\.tsx?$/.test(path) && !/\.(stories|test)\./.test(path);
const isStory = (path) => /\.stories\.tsx$/.test(path);

function createProgram(files) {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(ROOT, "tsconfig.json"),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  );
  if (!config)
    throw new Error("Couldn't read packages/registry/tsconfig.json.");
  return ts.createProgram(files, config.options);
}

const isExported = (node) =>
  ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export;

function docComment(node) {
  const text = ts
    .getJSDocCommentsAndTags(node)
    .filter(ts.isJSDoc)
    .map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "")
    .join(" ");
  return text.replace(/\s+/g, " ").trim();
}

const fromNodeModules = (declaration) =>
  declaration.getSourceFile().fileName.includes("/node_modules/");

/* The native elements a props type passes through, read from how it's written. */
function passedElements(checker, typeNode) {
  const elements = new Set();
  const seen = new Set();
  const visit = (node) => {
    if (!node || seen.has(node)) return;
    seen.add(node);
    const text = node.getText();
    for (const match of text.matchAll(
      /ComponentProps(?:WithRef|WithoutRef)?<\s*"([a-z0-9]+)"\s*>/g,
    ))
      elements.add(match[1]);
    /* An element type that varies (an `as` prop) is named by its type. */
    for (const match of text.matchAll(
      /HTMLAttributes<\s*HTML(\w*)Element\s*>/g,
    ))
      elements.add(match[1] ? match[1].toLowerCase() : "HTMLElement");
    if (
      ts.isTypeReferenceNode(node) ||
      ts.isExpressionWithTypeArguments(node)
    ) {
      const symbol = checker.getSymbolAtLocation(
        ts.isTypeReferenceNode(node) ? node.typeName : node.expression,
      );
      const target =
        symbol && symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol;
      for (const declaration of target?.declarations ?? [])
        if (!fromNodeModules(declaration)) visit(declaration);
    }
    node.forEachChild(visit);
  };
  visit(typeNode);
  return [...elements];
}

/* Defaults come from where the component destructures its props. */
function defaultsIn(fn) {
  const defaults = new Map();
  const visit = (node) => {
    if (ts.isBindingElement(node) && node.initializer) {
      const name = (node.propertyName ?? node.name).getText();
      if (!defaults.has(name)) defaults.set(name, node.initializer.getText());
    }
    node.forEachChild(visit);
  };
  visit(fn);
  return defaults;
}

function literalValues(type) {
  const parts = type.isUnion() ? type.types : [type];
  const values = parts
    .filter((part) => !(part.flags & ts.TypeFlags.Undefined))
    .map((part) => (part.isStringLiteral() ? part.value : null));
  return values.length > 1 && values.every((value) => value !== null)
    ? values
    : null;
}

function describeProps(checker, fn, descriptions) {
  const param = fn.parameters[0];
  if (!param) return null;
  const type = checker.getTypeAtLocation(param);
  const variants = type.isUnion() ? type.types : [type];
  const byName = new Map();
  for (const variant of variants) {
    for (const symbol of checker.getPropertiesOfType(variant)) {
      const declarations = symbol.declarations ?? [];
      /* A native prop is listed only when the story documents it, such as disabled. */
      if (
        declarations.length === 0 ||
        (declarations.every(fromNodeModules) && !descriptions.has(symbol.name))
      )
        continue;
      const entry = byName.get(symbol.name) ?? { symbols: [], optional: false };
      entry.symbols.push(symbol);
      if (symbol.flags & ts.SymbolFlags.Optional) entry.optional = true;
      byName.set(symbol.name, entry);
    }
  }
  /* A variant that types a prop `undefined` forbids it there; the prop is described from the others. */
  const allows = (declaration) =>
    declaration.type?.kind !== ts.SyntaxKind.UndefinedKeyword;
  const defaults = defaultsIn(fn);
  /* Optional overall but required by one form of the props, as Pagination's `onPageChange` is without `href`. */
  const requiredByAForm = new Set(
    [...byName]
      .filter(([, { symbols }]) =>
        symbols.some(
          (symbol) =>
            !(symbol.flags & ts.SymbolFlags.Optional) &&
            (symbol.declarations ?? []).some(allows),
        ),
      )
      .map(([name]) => name),
  );
  const props = [];
  for (const [name, { symbols, optional }] of byName) {
    const symbol = symbols.find((s) => (s.declarations ?? []).some(allows));
    if (!symbol) continue;
    const propType = checker.getTypeOfSymbolAtLocation(symbol, param);
    /* As the source writes it (ReactNode, Size), rather than what that expands to. */
    const written = symbol.declarations.find(
      (declaration) =>
        !fromNodeModules(declaration) &&
        allows(declaration) &&
        declaration.type,
    )?.type;
    const text = written
      ? written.getText().replace(/\s+/g, " ")
      : checker
          .typeToString(
            checker.getNonNullableType(propType),
            undefined,
            ts.TypeFormatFlags.NoTruncation |
              ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
          )
          .replace(/^import\("[^"]+"\)\./, "");
    const description =
      descriptions.get(name) ??
      ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
    const values = literalValues(propType);
    /* A default set outside the destructuring, such as in a part the prop is passed to. */
    const defaultTag = symbol
      .getJsDocTags(checker)
      .find((tag) => tag.name === "default");
    /* A written @default says what readers should see, so it wins over the code's expression. */
    const defaultValue =
      (defaultTag?.text
        ? ts.displayPartsToString(defaultTag.text).trim() || undefined
        : undefined) ?? defaults.get(name);
    props.push({
      name,
      type: text,
      ...(values && values.join(" | ") !== text ? { values } : {}),
      required: !optional && symbols.length === variants.length,
      ...(defaultValue ? { default: defaultValue } : {}),
      ...(description ? { description } : {}),
    });
  }
  return {
    props,
    requiredByAForm,
    passesThrough: param.type ? passedElements(checker, param.type) : [],
  };
}

/* The story file's meta: which component it documents, and each argTypes description. */
function storyMeta(file) {
  const descriptions = new Map();
  let component = null;
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && node.name.getText() === "component")
      component ??= node.initializer.getText();
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === "argTypes" &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const arg of node.initializer.properties) {
        if (
          !ts.isPropertyAssignment(arg) ||
          !ts.isObjectLiteralExpression(arg.initializer)
        )
          continue;
        const description = arg.initializer.properties.find(
          (p) =>
            ts.isPropertyAssignment(p) && p.name.getText() === "description",
        );
        if (description && ts.isStringLiteralLike(description.initializer))
          descriptions.set(
            arg.name.getText().replace(/["']/g, ""),
            description.initializer.text,
          );
      }
    }
    if (!component || descriptions.size === 0) node.forEachChild(visit);
  };
  visit(file);
  return { component, descriptions };
}

/* A story tagged "behavior" only tests something, so it's a guarantee rather than an example. */
function hasBehaviorTag(story) {
  if (!story || !ts.isObjectLiteralExpression(story)) return false;
  const tags = story.properties.find(
    (property) =>
      ts.isPropertyAssignment(property) && property.name.getText() === "tags",
  )?.initializer;
  return (
    tags !== undefined &&
    ts.isArrayLiteralExpression(tags) &&
    tags.elements.some(
      (tag) => ts.isStringLiteral(tag) && tag.text === "behavior",
    )
  );
}

function storiesIn(file) {
  return file.statements
    .filter((node) => ts.isVariableStatement(node) && isExported(node))
    .map((node) => {
      const declaration = node.declarationList.declarations[0];
      const behavior = hasBehaviorTag(declaration.initializer);
      return {
        name: declaration.name.getText(),
        kind: behavior ? "behavior" : "example",
        description: docComment(node),
      };
    });
}

/* Each example gets the code an app would write, and all of them share one block of imports and sample data. */
async function withCode(file, stories, props, requiredByAForm) {
  const written = await Promise.all(
    stories.map(async (story) =>
      story.kind === "example"
        ? {
            ...story,
            code: await exampleCode(file, story.name, props, requiredByAForm),
          }
        : story,
    ),
  );
  const codes = written.flatMap((story) => story.code ?? []);
  return {
    ...(codes.length ? { setup: await exampleSetup(file, codes) } : {}),
    stories: written,
  };
}

function wordSetsIn(checker, file) {
  const sets = {};
  for (const node of file.statements) {
    if (!isExported(node)) continue;
    if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) {
        let init = declaration.initializer;
        while (
          init &&
          (ts.isAsExpression(init) || ts.isSatisfiesExpression(init))
        )
          init = init.expression;
        if (
          init &&
          ts.isArrayLiteralExpression(init) &&
          init.elements.length > 0 &&
          init.elements.every(ts.isStringLiteralLike)
        )
          sets[declaration.name.getText()] = init.elements.map((e) => e.text);
      }
    }
    if (ts.isTypeAliasDeclaration(node)) {
      const values = literalValues(checker.getTypeAtLocation(node.name));
      if (values) sets[node.name.text] = values;
    }
  }
  return sets;
}

/* The comment just above a data-slot, which says what the part is. */
function commentAbove(node, text) {
  const range = ts.getLeadingCommentRanges(text, node.pos)?.at(-1);
  return range
    ? text
        .slice(range.pos, range.end)
        .replace(/^\/\*+|\*+\/$|^\/\//g, "")
        .replace(/^\s*\*\s?/gm, "")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

/* Each part an app can style, by its data-slot, in source order. */
function slotsIn(files) {
  const slots = new Map();
  for (const file of files) {
    const visit = (node) => {
      const value =
        ts.isJsxAttribute(node) && node.name.getText() === "data-slot"
          ? node.initializer
          : ts.isPropertyAssignment(node) &&
              ts.isStringLiteral(node.name) &&
              node.name.text === "data-slot"
            ? node.initializer
            : undefined;
      if (value && ts.isStringLiteral(value) && !slots.get(value.text))
        slots.set(value.text, commentAbove(node, file.text));
      node.forEachChild(visit);
    };
    visit(file);
  }
  return [...slots].map(([slot, part]) => ({ slot, ...(part && { part }) }));
}

const oneLine = (text) => text.replace(/\s+/g, " ").trim();

/* `Object.assign(push, { success })` is called as `push` is. */
function calledAs(value) {
  if (
    !value ||
    !ts.isCallExpression(value) ||
    value.expression.getText() !== "Object.assign"
  )
    return value;
  const [first] = value.arguments;
  return value
    .getSourceFile()
    .statements.find(
      (node) =>
        ts.isFunctionDeclaration(node) && node.name?.text === first?.getText(),
    );
}

/* The functions a statement declares. */
function functionsOf(node) {
  const declared = ts.isFunctionDeclaration(node)
    ? [{ name: node.name, fn: node }]
    : ts.isVariableStatement(node)
      ? node.declarationList.declarations.map((declaration) => ({
          name: declaration.name,
          fn: calledAs(declaration.initializer),
        }))
      : [];
  return declared
    .filter(({ name, fn }) => name && fn && ts.isFunctionLike(fn) && fn.body)
    .map(({ name, fn }) => ({ name: name.getText(), fn, node }));
}

/* What a file passes on from another with `export { getButtonClasses }`. */
function reexportsIn(checker, file) {
  return file.statements
    .filter(
      (node) =>
        ts.isExportDeclaration(node) &&
        !node.isTypeOnly &&
        node.exportClause &&
        ts.isNamedExports(node.exportClause),
    )
    .flatMap((node) => node.exportClause.elements)
    .flatMap((element) => {
      const local = checker.getExportSpecifierLocalTargetSymbol(element);
      const target =
        local && local.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(local)
          : local;
      let node = target?.valueDeclaration;
      while (node && !ts.isSourceFile(node.parent)) node = node.parent;
      return node && !node.getSourceFile().isDeclarationFile
        ? functionsOf(node).filter(({ name }) => name === target.name)
        : [];
    });
}

/* The hooks and helpers a file exports, each as it's called, with the types its signature names. */
function functionsIn(checker, file) {
  const functions = [];
  const types = new Map();
  /* A named type brings the types it names in turn. */
  const collect = (text, from) => {
    for (const [word] of text.matchAll(/\b[A-Z]\w+\b/g)) {
      const node = from.statements.find(
        (statement) =>
          (ts.isInterfaceDeclaration(statement) ||
            ts.isTypeAliasDeclaration(statement)) &&
          statement.name.text === word,
      );
      if (!node || types.has(word)) continue;
      types.set(word, node.getText().replace(/^export /, ""));
      collect(types.get(word).replace(/\/\*[\s\S]*?\*\//g, ""), from);
    }
  };
  const exported = [
    ...file.statements.filter(isExported).flatMap(functionsOf),
    ...reexportsIn(checker, file),
  ].filter(({ name }) => /^[a-z]/.test(name));
  for (const { name, fn, node } of exported) {
    const from = node.getSourceFile();
    const start = ts.isFunctionDeclaration(fn) ? fn.name.end : fn.getStart();
    const end = ts.isArrowFunction(fn)
      ? fn.equalsGreaterThanToken.getStart()
      : fn.body.getStart();
    const signature = oneLine(`${name}${from.text.slice(start, end)}`);
    const description = docComment(node);
    functions.push({
      name,
      signature,
      ...(description ? { description } : {}),
    });
    collect(signature, from);
  }
  return { functions, types: [...types.values()] };
}

/** Every docs file, keyed by its path under packages/registry, and any argTypes entry that names no prop. */
export async function buildDocs() {
  const builds = DOCS_BUILDS.map(({ manifest, out }) => ({
    out,
    items: readJson(join(ROOT, manifest)).items,
  }));
  const files = builds.flatMap(({ items }) =>
    items.flatMap((item) =>
      item.files
        .map((file) => resolve(ROOT, file.path))
        .filter((path) => /\.tsx?$/.test(path)),
    ),
  );
  const program = createProgram(files);
  const checker = program.getTypeChecker();
  const source = (path) => program.getSourceFile(resolve(ROOT, path));
  const output = new Map();
  const unmatchedArgs = [];
  /* Files other components share, whose parts are styled through the component that renders them. */
  const shared = new Set(
    builds.flatMap(({ items }) =>
      items
        .filter((item) => item.meta?.support)
        .flatMap((item) => item.files.map((file) => file.path)),
    ),
  );
  const sharedFilesOf = (file) =>
    file.statements
      .filter(
        (node) =>
          (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
          node.moduleSpecifier &&
          ts.isStringLiteral(node.moduleSpecifier),
      )
      .map((node) =>
        node.moduleSpecifier.text.replace(/^@\/ui\/(.+)$/, "src/$1.tsx"),
      )
      .filter((path) => shared.has(path))
      .map(source);

  for (const { out, items } of builds) {
    const byName = new Map(items.map((item) => [item.name, item]));
    for (const item of items) {
      if (item.name.endsWith("-story")) continue;
      const storyFile = byName
        .get(`${item.name}-story`)
        ?.files.find((file) => isStory(file.path));
      const story = storyFile ? source(storyFile.path) : undefined;
      const meta = story
        ? storyMeta(story)
        : { component: null, descriptions: new Map() };
      const exported = item.files
        .filter((f) => isSource(f.path))
        .flatMap((f) => source(f.path)?.statements ?? [])
        .filter(
          (node) =>
            ts.isFunctionDeclaration(node) && node.name && isExported(node),
        )
        .map((node) => node.name.text);
      /* A story may wrap the component (to fix a generic); its descriptions then belong to the item's namesake. */
      const documented = exported.includes(meta.component)
        ? meta.component
        : item.name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
      const components = [];
      let requiredByAForm = new Set();
      let wordSets = {};
      for (const file of item.files.filter((f) => isSource(f.path))) {
        const sourceFile = source(file.path);
        if (!sourceFile) continue;
        for (const node of sourceFile.statements) {
          if (
            ts.isFunctionDeclaration(node) &&
            node.name &&
            isExported(node) &&
            /^[A-Z]/.test(node.name.text)
          ) {
            const { requiredByAForm: needed, ...described } = describeProps(
              checker,
              node,
              node.name.text === documented ? meta.descriptions : new Map(),
            ) ?? { props: [], passesThrough: [] };
            if (needed && node.name.text === documented)
              requiredByAForm = needed;
            components.push({
              name: node.name.text,
              ...(docComment(node) ? { description: docComment(node) } : {}),
              ...described,
            });
          }
        }
        if (file.path.startsWith("src/lib/"))
          wordSets = { ...wordSets, ...wordSetsIn(checker, sourceFile) };
      }
      const target = components.find((c) => c.name === documented);
      for (const arg of meta.descriptions.keys())
        if (!target?.props.some((prop) => prop.name === arg))
          unmatchedArgs.push(`${item.name}: ${arg}`);
      const sources = item.files
        .filter((file) => isSource(file.path))
        .map((file) => source(file.path))
        .filter(Boolean);
      const helpers = sources.map((file) => functionsIn(checker, file));
      const functions = helpers.flatMap((helper) => helper.functions);
      const types = helpers.flatMap((helper) => helper.types);
      const slots = components.length
        ? slotsIn([
            ...new Set(sources.flatMap((f) => [f, ...sharedFilesOf(f)])),
          ])
        : [];
      const docs = {
        name: item.name,
        ...(components.length ? { components } : {}),
        ...(functions.length ? { functions } : {}),
        ...(types.length ? { types } : {}),
        ...(slots.length ? { slots } : {}),
        ...(story
          ? await withCode(
              story,
              storiesIn(story),
              target?.props ?? [],
              requiredByAForm,
            )
          : {}),
        ...(Object.keys(wordSets).length ? { wordSets } : {}),
      };
      if (Object.keys(docs).length > 1)
        output.set(
          `${out}/${item.name}.json`,
          `${JSON.stringify(docs, null, 2)}\n`,
        );
    }
  }
  return { output, unmatchedArgs };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { output } = await buildDocs();
  for (const { out } of DOCS_BUILDS) {
    const dir = join(ROOT, out);
    mkdirSync(dir, { recursive: true });
    /* A removed item stops being served. */
    for (const name of readdirSync(dir))
      if (!output.has(`${out}/${name}`)) rmSync(join(dir, name));
  }
  for (const [path, content] of output) {
    mkdirSync(dirname(join(ROOT, path)), { recursive: true });
    writeFileSync(join(ROOT, path), content);
  }
  console.log(`Wrote docs for ${output.size} items.`);
}
