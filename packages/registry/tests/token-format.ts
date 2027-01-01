/* What the W3C Design Tokens format, 2025.10, allows a token file to hold:
   https://www.designtokens.org/tr/2025.10/format/ and its color module. */

type Json = Record<string, unknown>;

const isRecord = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const isWithin = (value: unknown, min: number, max: number) =>
  isNumber(value) && value >= min && value <= max;
const hasOnly = (value: Json, keys: string[]) =>
  Object.keys(value).every((key) => keys.includes(key));

const FONT_WEIGHTS =
  /^(thin|hairline|(extra|ultra)-(light|bold|black)|light|normal|regular|book|medium|(semi|demi)-bold|bold|black|heavy)$/;

const isAmount = (value: unknown, units: string[]) =>
  isRecord(value) &&
  hasOnly(value, ["value", "unit"]) &&
  isNumber(value.value) &&
  units.includes(String(value.unit));
const isDimension = (value: unknown) => isAmount(value, ["px", "rem"]);

/* Adire UI writes sRGB and OKLCH only, so another color space here is a mistake. */
const COMPONENTS: Record<string, (components: unknown[]) => boolean> = {
  srgb: (components) => components.every((one) => isWithin(one, 0, 1)),
  oklch: ([lightness, chroma, hue]) =>
    isWithin(lightness, 0, 1) &&
    isWithin(chroma, 0, Infinity) &&
    isWithin(hue, 0, 360) &&
    hue !== 360,
};
const isColor = (value: unknown) =>
  isRecord(value) &&
  hasOnly(value, ["colorSpace", "components", "alpha", "hex"]) &&
  Array.isArray(value.components) &&
  value.components.length === 3 &&
  COMPONENTS[String(value.colorSpace)]?.(value.components) === true &&
  (value.alpha === undefined || isWithin(value.alpha, 0, 1)) &&
  (value.hex === undefined || /^#[0-9a-f]{6}$/i.test(String(value.hex)));

const isShadow = (value: unknown) =>
  isRecord(value) &&
  hasOnly(value, ["color", "offsetX", "offsetY", "blur", "spread", "inset"]) &&
  isColor(value.color) &&
  [value.offsetX, value.offsetY, value.blur, value.spread].every(isDimension) &&
  (value.inset === undefined || typeof value.inset === "boolean");

const CHECKS: Record<string, (value: unknown) => boolean> = {
  color: isColor,
  dimension: isDimension,
  duration: (value) => isAmount(value, ["ms", "s"]),
  number: isNumber,
  fontWeight: (value) =>
    isWithin(value, 1, 1000) ||
    (typeof value === "string" && FONT_WEIGHTS.test(value)),
  /* One name each: a comma means a whole CSS stack in one string. */
  fontFamily: (value) =>
    (Array.isArray(value) ? value : [value]).every(
      (name) => typeof name === "string" && name !== "" && !/[,"]/.test(name),
    ) && !(Array.isArray(value) && value.length === 0),
  cubicBezier: (value) =>
    Array.isArray(value) &&
    value.length === 4 &&
    value.every(isNumber) &&
    isWithin(value[0], 0, 1) &&
    isWithin(value[2], 0, 1),
  shadow: (value) =>
    Array.isArray(value)
      ? value.length > 0 && value.every(isShadow)
      : isShadow(value),
  gradient: (value) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (stop) =>
        isRecord(stop) &&
        hasOnly(stop, ["color", "position"]) &&
        isColor(stop.color) &&
        isWithin(stop.position, 0, 1),
    ),
};

const TOKEN_KEYS = [
  "$value",
  "$type",
  "$description",
  "$extensions",
  "$deprecated",
];

/** Everything in a token file the format doesn't allow, each with its path. */
export function formatProblems(file: unknown): string[] {
  const problems: string[] = [];
  const tokens = new Map<string, Json>();
  const visit = (node: Json, path: string) => {
    if ("$value" in node) {
      tokens.set(path, node);
      for (const key of Object.keys(node))
        if (!TOKEN_KEYS.includes(key))
          problems.push(`${path}: a token can't hold "${key}"`);
      return;
    }
    for (const [name, child] of Object.entries(node)) {
      if (name.startsWith("$")) continue;
      const at = path ? `${path}.${name}` : name;
      if (/[{}.]/.test(name))
        problems.push(`${at}: a name can't hold { } or .`);
      if (isRecord(child)) visit(child, at);
      else problems.push(`${at}: neither a token nor a group`);
    }
  };
  if (!isRecord(file)) return ["The file isn't an object."];
  visit(file, "");

  const aliasOf = (token: Json) =>
    String(token.$value).match(/^\{([^{}]+)\}$/)?.[1];
  for (const [path, token] of tokens) {
    let target = token;
    const seen = new Set([path]);
    for (let alias = aliasOf(target); alias; alias = aliasOf(target)) {
      const next = tokens.get(alias);
      if (!next || seen.has(alias)) {
        problems.push(
          `${path}: {${alias}} ${next ? "points back at itself" : "points at nothing"}`,
        );
        break;
      }
      seen.add(alias);
      target = next;
    }
    if (aliasOf(target)) continue;
    const type = String(target.$type);
    if (token !== target && token.$type !== undefined && token.$type !== type)
      problems.push(
        `${path}: typed ${String(token.$type)}, but it's a ${type}`,
      );
    if (token !== target) continue;
    const check = CHECKS[type];
    if (!check)
      problems.push(`${path}: "${type}" isn't a type Adire UI writes`);
    else if (!check(token.$value))
      problems.push(`${path}: not a ${type}: ${JSON.stringify(token.$value)}`);
  }
  return problems;
}
