// Turns a story into the code an app would write: real JSX with the story's args as props,
// and the imports and sample data the examples share. Storybook's own parts, such as `args`,
// `play` and `fn()`, never reach the output. tests/example-code.test.ts compiles every example.
import prettier from "prettier";
import ts from "typescript";

const NOOP = "() => {}";
/* A story passes these native props as `false` only to give them a control. */
const NATIVE_BOOLEANS = new Set(["disabled", "required", "readOnly"]);

const unwrap = (node) => {
  while (
    node &&
    (ts.isParenthesizedExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isAsExpression(node))
  )
    node = node.expression;
  return node;
};

const isSpy = (node) =>
  ts.isCallExpression(node) &&
  ts.isIdentifier(node.expression) &&
  node.expression.text === "fn";

const propertyOf = (object, name) =>
  object?.properties.find((property) => property.name?.getText() === name);

const objectOf = (file, name) => {
  for (const node of file.statements) {
    if (!ts.isVariableStatement(node)) continue;
    const declaration = node.declarationList.declarations[0];
    if (declaration.name.getText() !== name) continue;
    const value = unwrap(declaration.initializer);
    return value && ts.isObjectLiteralExpression(value) ? value : undefined;
  }
};

/* `const PaletteTable = (props) => <DataTable {...props} />` only fixes a generic for the args' types. */
function unwrapComponent(file, name) {
  for (const node of file.statements) {
    if (!ts.isVariableStatement(node)) continue;
    const { name: declared, initializer } =
      node.declarationList.declarations[0];
    if (declared.getText() !== name || !initializer) continue;
    const body = ts.isArrowFunction(initializer) && unwrap(initializer.body);
    if (
      body &&
      ts.isJsxSelfClosingElement(body) &&
      body.attributes.properties.length === 1 &&
      ts.isJsxSpreadAttribute(body.attributes.properties[0])
    )
      return body.tagName.getText();
  }
  return name;
}

/* The args written in an object, following `...Default.args` to the story it names. */
function argsIn(file, object) {
  const args = new Map();
  const value = unwrap(propertyOf(object, "args")?.initializer);
  for (const property of value?.properties ?? []) {
    if (ts.isSpreadAssignment(property)) {
      const from = unwrap(property.expression);
      if (!ts.isPropertyAccessExpression(from) || from.name.text !== "args")
        throw new Error(`Can't read ${property.getText()} in a story's args.`);
      const story = objectOf(file, from.expression.getText());
      for (const [name, node] of argsIn(file, story)) args.set(name, node);
      continue;
    }
    const name = property.name.getText().replace(/^["']|["']$/g, "");
    if (ts.isShorthandPropertyAssignment(property))
      args.set(name, property.name);
    else if (ts.isPropertyAssignment(property))
      args.set(name, property.initializer);
    else throw new Error(`Can't read ${property.getText()} in a story's args.`);
  }
  return args;
}

/* Names a piece of code reads, leaving out property names, keys and attribute names. */
function namesRead(code) {
  const names = new Set();
  const visit = (node) => {
    if (ts.isIdentifier(node)) {
      const { parent } = node;
      const isName =
        (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
        (ts.isPropertyAssignment(parent) && parent.name === node) ||
        (ts.isPropertySignature(parent) && parent.name === node) ||
        ts.isJsxAttribute(parent);
      if (!isName) names.add(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(
    ts.createSourceFile(
      "example.tsx",
      code,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    ),
  );
  return names;
}

/* Writes a node's source, replacing what only means something inside a story. */
function createWriter({
  args,
  defaults,
  component,
  ownArgs = new Set(),
  required = new Set(),
}) {
  let rest = null;
  let excluded = new Set();
  let locals = new Map();
  let usesArgs = false;

  const argValue = (name) => {
    const node = args.get(name);
    return node ? write(node) : "undefined";
  };

  /* The arg a node reads: `args.tone`, or a name the render function took from args. */
  const argRead = (node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === rest
    )
      return node.name.text;
    if (ts.isIdentifier(node) && locals.has(node.text)) {
      const { parent } = node;
      const isName =
        (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
        (ts.isPropertyAssignment(parent) && parent.name === node) ||
        ts.isJsxAttribute(parent);
      return isName ? null : locals.get(node.text);
    }
    return null;
  };

  /* A call that only tells the Actions panel, such as `args.onOpenChange?.(next)`. */
  const isSpyCall = (node) => {
    if (!ts.isCallExpression(node)) return false;
    const name = argRead(node.expression);
    if (name === null) return false;
    const value = args.get(name);
    return !value || isSpy(value);
  };

  const isNoise = (name, node) => {
    const text = node.getText();
    if (text === "undefined") return true;
    const known = defaults.get(name);
    if (known?.default !== undefined) return known.default === text;
    return (
      text === "false" &&
      (NATIVE_BOOLEANS.has(name) || known?.type === "ReactNode")
    );
  };

  /* A spy the meta sets feeds the Actions panel; an app writes that callback only when it needs it. */
  const isPanelSpy = (name, node) =>
    isSpy(node) && !ownArgs.has(name) && !required.has(name);

  const attribute = (name, node) => {
    const value = unwrap(node);
    if (value.kind === ts.SyntaxKind.TrueKeyword) return name;
    if (ts.isStringLiteral(value) && !/["\\\n&]/.test(value.text))
      return `${name}="${value.text}"`;
    return `${name}={${write(node)}}`;
  };

  const attributes = (tag, skip) =>
    [...args]
      .filter(
        ([name, node]) =>
          name !== "children" &&
          !skip.has(name) &&
          !excluded.has(name) &&
          !isPanelSpy(name, node) &&
          !(tag === component && isNoise(name, node)),
      )
      .map(([name, node]) => attribute(name, node))
      .join(" ");

  const children = () => {
    const node = args.get("children");
    if (!node || excluded.has("children")) return "";
    const value = unwrap(node);
    if (
      value.kind === ts.SyntaxKind.FalseKeyword ||
      value.getText() === "undefined"
    )
      return "";
    if (
      ts.isStringLiteral(value) &&
      value.text.trim() === value.text &&
      !/[{}<>&\\\n]/.test(value.text)
    )
      return value.text;
    /* The fragment only made several children one arg. */
    if (ts.isJsxFragment(value))
      return value.children.map((c) => write(c)).join("");
    if (ts.isJsxElement(value) || ts.isJsxSelfClosingElement(value))
      return write(value);
    return `{${write(node)}}`;
  };

  const element = (tag, props, inner) =>
    inner ? `<${tag} ${props}>${inner}</${tag}>` : `<${tag} ${props} />`;

  const isArgsSpread = (attr) =>
    ts.isJsxSpreadAttribute(attr) &&
    ts.isIdentifier(attr.expression) &&
    attr.expression.text === rest;

  const replacement = (node) => {
    if (isSpy(node)) return node.arguments[0] ? write(node.arguments[0]) : NOOP;
    if (ts.isExpressionStatement(node) && isSpyCall(node.expression)) return "";
    if (ts.isArrowFunction(node) && isSpyCall(node.body))
      return `${write(node, node.body.pos)} {}`;
    if (
      ts.isJsxSelfClosingElement(node) &&
      node.attributes.properties.some(isArgsSpread)
    )
      return element(
        node.tagName.getText(),
        node.attributes.properties.map((attr) => write(attr)).join(" "),
        propertyNames(node.attributes).has("children") ? "" : children(),
      );
    if (isArgsSpread(node)) {
      const siblings = node.parent;
      return attributes(
        siblings.parent.tagName.getText(),
        propertyNames(siblings),
      );
    }
    /* `args.onPick && …`: whether the story sets the arg is known, so only the outcome stays. */
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
      argRead(node.left) !== null
    ) {
      const value = args.get(argRead(node.left));
      if (!value) return "undefined";
      if (isSpy(value)) return write(node.right);
    }
    if (ts.isConditionalExpression(node) && argRead(node.condition) !== null) {
      const value = args.get(argRead(node.condition));
      if (!value) return write(node.whenFalse);
      if (isSpy(value)) return write(node.whenTrue);
    }
    /* A prop set to undefined, and a JSX hole left with nothing or only a comment, say nothing. */
    const hole = ts.isJsxAttribute(node) ? node.initializer : node;
    if (
      hole &&
      ts.isJsxExpression(hole) &&
      (ts.isJsxAttribute(node) || !ts.isJsxAttribute(node.parent)) &&
      (!hole.expression || write(hole.expression) === "undefined")
    )
      return "";
    const name = argRead(node);
    if (name !== null) return argValue(name);
    if (ts.isIdentifier(node) && node.text === rest) usesArgs = true;
    return null;
  };

  const propertyNames = (node) =>
    new Set(
      node.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText()),
    );

  /** A node's source with the replacements made, up to `end` when given. */
  function write(node, end) {
    if (end === undefined) {
      const own = replacement(node);
      if (own !== null) return own;
    }
    const text = node.getSourceFile().text;
    let position = node.getStart();
    const stop = end ?? node.end;
    let out = "";
    /* Between two nodes there are only tokens and comments, and a story's comments are about the story. */
    const between = (from, to) =>
      text.slice(from, to).replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
    ts.forEachChild(node, (child) => {
      const start = child.getStart();
      if (start >= stop || child.end > stop) return;
      out += between(position, start) + write(child);
      position = child.end;
    });
    return position === node.getStart()
      ? text.slice(position, stop)
      : out + between(position, stop);
  }

  /* Reads `(args)` or `({ onOpenChange, ...args })`. */
  const takeParameter = (parameter) => {
    if (!parameter) return;
    if (ts.isIdentifier(parameter.name)) {
      rest = parameter.name.text;
      return;
    }
    for (const binding of parameter.name.elements) {
      if (binding.dotDotDotToken) {
        rest = binding.name.getText();
        continue;
      }
      const name = (binding.propertyName ?? binding.name).getText();
      excluded.add(name);
      locals.set(binding.name.getText(), name);
    }
  };

  return {
    write,
    fromArgs: () =>
      element(component, attributes(component, new Set()), children()),
    fromRender(render) {
      takeParameter(render.parameters[0]);
      const body = unwrap(render.body);
      const written = write(body);
      /* A render that hands `args` on whole keeps an `args` of its own. */
      const own = usesArgs
        ? `const args: ComponentProps<typeof ${component}> = { ${[...args].map(([name, node]) => `${JSON.stringify(name)}: ${write(node)}`).join(", ")} };`
        : "";
      if (ts.isBlock(body))
        return `function Example() {${own}${written.slice(1)}`;
      return own
        ? `function Example() {${own} return (${written}); }`
        : written;
    },
  };
}

const format = async (code) =>
  (
    await prettier.format(code, {
      parser: "typescript",
      filepath: "example.tsx",
    })
  )
    .trim()
    .replace(/^(<[\s\S]*>);$/, "$1");

/**
 * A story's code as an app would write it. `props` are the documented component's, for its
 * defaults, and `required` names the ones it needs in at least one form.
 */
export async function exampleCode(file, name, props, required) {
  const meta = objectOf(file, "meta");
  const story = objectOf(file, name);
  /* `Combobox as ComponentType<…>` only fixes a generic for the args' types. */
  const component = unwrapComponent(
    file,
    unwrap(propertyOf(meta, "component").initializer).getText(),
  );
  /* `undefined` in a story takes the meta's arg away, so it goes after the two are merged. */
  const storyArgs = argsIn(file, story);
  const args = new Map([...argsIn(file, meta), ...storyArgs]);
  for (const [name, node] of args)
    if (node.getText() === "undefined") args.delete(name);
  const render =
    propertyOf(story, "render")?.initializer ??
    propertyOf(meta, "render")?.initializer;
  const writer = createWriter({
    args,
    component,
    ownArgs: new Set(storyArgs.keys()),
    required,
    defaults: new Map(props.map((prop) => [prop.name, prop])),
  });
  return format(render ? writer.fromRender(render) : writer.fromArgs());
}

/** The imports and sample data a file's examples read, once for all of them. */
export async function exampleSetup(file, codes) {
  const { write } = createWriter({
    args: new Map(),
    defaults: new Map(),
    component: "",
  });
  const needed = new Set(codes.flatMap((code) => [...namesRead(code)]));
  const declarations = file.statements.filter(
    (node) =>
      ts.isVariableStatement(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node),
  );
  const namesOf = (node) =>
    ts.isVariableStatement(node)
      ? node.declarationList.declarations.map((d) => d.name.getText())
      : [node.name.text];
  const kept = new Map();
  let found = true;
  while (found) {
    found = false;
    for (const node of declarations) {
      if (kept.has(node) || !namesOf(node).some((name) => needed.has(name)))
        continue;
      const code = write(node);
      kept.set(node, code);
      for (const name of namesRead(code)) needed.add(name);
      found = true;
    }
  }
  const imports = file.statements
    .filter(ts.isImportDeclaration)
    .flatMap((node) => {
      const from = node.moduleSpecifier.text;
      const named = node.importClause?.namedBindings;
      if (/storybook/.test(from) || !named || !ts.isNamedImports(named))
        return [];
      const names = named.elements.filter((e) => needed.has(e.name.text));
      return names.length
        ? [
            `import { ${names.map((e) => e.getText()).join(", ")} } from "${from}";`,
          ]
        : [];
    });
  if (
    needed.has("ComponentProps") &&
    !imports.some((line) => line.includes("ComponentProps"))
  )
    imports.unshift('import type { ComponentProps } from "react";');
  return format(
    [
      imports.join("\n"),
      ...declarations.filter((node) => kept.has(node)).map((n) => kept.get(n)),
    ].join("\n\n"),
  );
}

/** One example as a whole file's worth of code: the imports and sample data it reads, then the code. */
export async function exampleWithSetup(source, code) {
  const file = ts.createSourceFile(
    "story.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  return `${await exampleSetup(file, [code])}\n\n${code}`.trim();
}
