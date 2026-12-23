import {
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

export interface ToCodeOptions {
  /** Props whose value equals the one here are left out, so the code shows only what was changed. */
  defaults?: Record<string, unknown>;
}

const INDENT = "  ";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** The name a reader would type: the tag, or the component's display name. */
function getTypeName(type: unknown): string {
  if (typeof type === "string") return type;
  if (type === Fragment) return "";
  if (typeof type === "function") {
    const displayName = "displayName" in type ? type.displayName : undefined;
    return typeof displayName === "string"
      ? displayName
      : type.name || "Component";
  }
  if (isRecord(type)) {
    if (typeof type.displayName === "string") return type.displayName;
    /* memo() and forwardRef() wrap the real component. */
    return getTypeName(type.type ?? type.render);
  }
  return "Component";
}

function formatValue(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value === "string")
    return value.includes('"') ? `{${JSON.stringify(value)}}` : `"${value}"`;
  if (typeof value === "number" || typeof value === "bigint")
    return `{${String(value)}}`;
  if (typeof value === "boolean") return value ? "" : "{false}";
  if (typeof value === "function") return "{() => {}}";
  if (isValidElement(value)) return `{${elementToCode(value, {}, 0).trim()}}`;
  const literal = toLiteral(value);
  return literal === null ? null : `{${literal}}`;
}

/* Objects and arrays as a person writes them: { display: "grid" }, not {"display":"grid"}.
   Long ones break one item per line, and elements inside them are written as JSX. */
function toLiteral(value: unknown, depth = 0): string | null {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean" || value === null)
    return String(value);
  if (typeof value === "function") return "() => {}";
  if (isValidElement(value)) {
    const lines = elementToCode(value, {}, 0).trim().split("\n");
    return lines.join(`\n${INDENT.repeat(depth)}`);
  }
  const inner = INDENT.repeat(depth + 1);
  const outer = INDENT.repeat(depth);
  const wrap = (
    open: string,
    items: string[],
    close: string,
    spaced: boolean,
  ) => {
    const flat = spaced
      ? `${open} ${items.join(", ")} ${close}`
      : `${open}${items.join(", ")}${close}`;
    return flat.length <= 60 && !flat.includes("\n")
      ? flat
      : `${open}\n${items.map((item) => `${inner}${item}`).join(",\n")},\n${outer}${close}`;
  };
  if (Array.isArray(value)) {
    const items = value.map((item) => toLiteral(item, depth + 1));
    return items.includes(null)
      ? null
      : wrap(
          "[",
          items.filter((item) => item !== null),
          "]",
          false,
        );
  }
  if (isRecord(value)) {
    const entries = Object.entries(value).map(([key, entry]) => {
      const literal = toLiteral(entry, depth + 1);
      const name = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
      return literal === null ? null : `${name}: ${literal}`;
    });
    return entries.includes(null)
      ? null
      : wrap(
          "{",
          entries.filter((entry) => entry !== null),
          "}",
          true,
        );
  }
  return null;
}

function formatProps(
  props: Record<string, unknown>,
  defaults: Record<string, unknown>,
): string[] {
  return Object.entries(props).flatMap(([name, value]) => {
    if (name === "children" || name === "key" || name === "ref") return [];
    /* Storybook's fn() stand-ins fill handlers so the canvas logs them; readers don't write them. */
    if (typeof value === "function" && /^on[A-Z]/.test(name)) return [];
    if (name in defaults && Object.is(defaults[name], value)) return [];
    const formatted = formatValue(value);
    if (formatted === null) return [];
    return [formatted === "" ? name : `${name}=${formatted}`];
  });
}

function textToCode(text: string): string {
  return text.replace(/[{}<>]/g, (char) => `{"${char}"}`);
}

function childrenToCode(
  children: unknown,
  defaults: Record<string, unknown>,
  depth: number,
): string[] {
  const list = Array.isArray(children) ? children.flat(Infinity) : [children];
  return list.flatMap((child): string[] => {
    if (child === null || child === undefined || typeof child === "boolean")
      return [];
    if (typeof child === "string" || typeof child === "number") {
      const text = String(child).trim();
      return text ? [`${INDENT.repeat(depth)}${textToCode(text)}`] : [];
    }
    if (isValidElement(child)) return [elementToCode(child, defaults, depth)];
    return [];
  });
}

/** One element as JSX, indented by depth, with its children on their own lines when they don't fit on one. */
export function elementToCode(
  element: ReactElement,
  defaults: Record<string, unknown>,
  depth: number,
): string {
  const pad = INDENT.repeat(depth);
  const name = getTypeName(element.type);
  const props: Record<string, unknown> = isRecord(element.props)
    ? element.props
    : {};
  /* A value that breaks over lines continues at its attribute's indent. */
  const attributes = formatProps(props, defaults).map((attribute) =>
    attribute.replace(/\n/g, `\n${pad}${INDENT}`),
  );
  const isTall = attributes.some((attribute) => attribute.includes("\n"));
  const children = childrenToCode(props.children, defaults, depth + 1);

  const inlineOpen = `<${name}${attributes.length ? ` ${attributes.join(" ")}` : ""}`;
  const open =
    (inlineOpen.length + pad.length > 80 && attributes.length > 1) || isTall
      ? `<${name}\n${attributes.map((attribute) => `${pad}${INDENT}${attribute}`).join("\n")}\n${pad}`
      : inlineOpen;

  if (children.length === 0)
    return `${pad}${open}${open.endsWith("\n" + pad) ? "" : " "}/>`;
  const single = children.length === 1 ? children[0]?.trim() : undefined;
  if (
    single !== undefined &&
    !single.includes("\n") &&
    (pad + open + single).length < 80 &&
    !open.includes("\n")
  ) {
    return `${pad}${open}>${single}</${name}>`;
  }
  return `${pad}${open}>\n${children.join("\n")}\n${pad}</${name}>`;
}

/** A rendered story as the JSX a reader would write, without the args left at their defaults. */
export function toCode(node: ReactNode, options: ToCodeOptions = {}): string {
  const defaults = options.defaults ?? {};
  return childrenToCode(node, defaults, 0).join("\n");
}
