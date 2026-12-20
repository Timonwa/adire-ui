// WCAG contrast check: every text-bearing variable pair in a theme, light and dark,
// must meet AA (4.5:1 for text, 3:1 for UI). Resolves hex, rgb() and
// color-mix(in srgb, …), and composites anything translucent over the page
// background first — the soft tones are color-mix against transparent, so without
// that they could not be measured. A pair that does not resolve fails rather than
// being skipped: a check that quietly measures nothing is worse than none.
//
//   node scripts/adire/check-contrast.mjs                     every theme in src/styles/themes
//   node scripts/adire/check-contrast.mjs path/to/mine.css    one theme
//
// A theme may sit beside an optional <theme>.contrast.json:
//   { "layers": ["../overrides.css"],                                    CSS read on top of the theme
//     "pairs":  [["--fg", "--bg", 4.5, "label"]],                       extra pairs to measure
//     "accept": [{ "fg": "--fg", "bg": "--bg", "reason": "why" }] }      pairs failed on purpose
// An accepted pair is still measured and printed with its reason, never silently skipped.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const norm = (value) => value.replace(/\s+/g, " ").trim();

function parse(path) {
	/* Comments first, so prose naming a selector or variable is not read as one. */
	const css = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
	const darkFound = css.indexOf('[data-mode="dark"]');
	/* A file with no dark block (an overrides layer, say) is light only. */
	const darkAt = darkFound === -1 ? css.length : darkFound;
	let endAt = css.lastIndexOf("@theme inline");
	/* Dark is written twice; the prefers-color-scheme copy holds the same values. */
	const mediaAt = css.indexOf("@media (prefers-color-scheme");
	if (mediaAt > darkAt) endAt = mediaAt;
	const read = (text) =>
		Object.fromEntries(
			[...text.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
				([, name, value]) => [name, norm(value)],
			),
		);
	return {
		light: read(css.slice(0, darkAt)),
		dark: read(css.slice(darkAt, endAt)),
	};
}

function resolve(variable, scope, theme, depth = 0) {
	const source =
		scope === "dark" ? { ...theme.light, ...theme.dark } : theme.light;
	const value = source[variable];
	return value === undefined ? null : toRgba(value, scope, theme, depth);
}

/** [r, g, b, alpha] with channels 0–255, or null when unreadable. */
function toRgba(raw, scope, theme, depth = 0) {
	if (depth > 8) return null;
	const value = norm(raw);
	if (value === "transparent") return [0, 0, 0, 0];

	let match = value.match(/^var\((--[a-z0-9-]+)\)$/);
	if (match) return resolve(match[1], scope, theme, depth + 1);

	if (value.startsWith("#")) {
		let hex = value.slice(1);
		if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
		const channel = (i) => parseInt(hex.slice(i, i + 2), 16);
		if (hex.length === 6) return [channel(0), channel(2), channel(4), 1];
		if (hex.length === 8)
			return [channel(0), channel(2), channel(4), channel(6) / 255];
		return null;
	}

	match = value.match(/^rgba?\((.+)\)$/);
	if (match) {
		const numbers = match[1]
			.split(/[,\s/]+/)
			.filter(Boolean)
			.map(Number);
		if (numbers.length < 3 || numbers.some(Number.isNaN)) return null;
		return [numbers[0], numbers[1], numbers[2], numbers[3] ?? 1];
	}

	match = value.match(
		/^color-mix\(\s*in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+?)\s*\)$/,
	);
	if (match) {
		const first = toRgba(match[1], scope, theme, depth + 1);
		const second = toRgba(match[3], scope, theme, depth + 1);
		if (!first || !second) return null;
		const p = Number(match[2]) / 100;
		const alpha = p * first[3] + (1 - p) * second[3];
		if (alpha === 0) return [0, 0, 0, 0];
		/* Premultiplied, per the color-mix spec. */
		const mix = (i) =>
			(p * first[3] * first[i] + (1 - p) * second[3] * second[i]) / alpha;
		return [mix(0), mix(1), mix(2), alpha];
	}

	return null;
}

/** fg composited onto an opaque bg. */
const over = (fg, bg) =>
	[0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));

function luminance([r, g, b]) {
	const f = (x) => {
		const c = x / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** base is the opaque page background any translucency resolves against. */
function ratio(fg, bg, base) {
	const solidBg = over(bg, base);
	const solidFg = over(fg, solidBg);
	const [light, dark] = [luminance(solidFg), luminance(solidBg)].sort(
		(a, b) => b - a,
	);
	return (light + 0.05) / (dark + 0.05);
}

const PAIRS = [
	["--text", "--bg", 4.5, "body text"],
	["--heading", "--bg", 4.5, "heading"],
	["--muted", "--bg", 4.5, "muted text"],
	["--subtle", "--bg", 4.5, "subtle/placeholder"],
	["--link", "--bg", 4.5, "link"],
	["--link-hover", "--bg", 4.5, "link hover"],
	["--link-secondary", "--bg", 4.5, "secondary link"],
	["--link-secondary-hover", "--bg", 4.5, "secondary link hover"],
	["--nav-item", "--bg", 4.5, "set item at rest"],
	["--nav-item-hover", "--bg", 4.5, "set item hovered"],
	["--nav-item-current", "--bg", 4.5, "set item current"],
	["--nav-item", "--neutral-soft", 4.5, "set item on a track"],
	[
		"--nav-item-hover",
		"--neutral-soft-hover",
		4.5,
		"set item hovered on a track",
	],
	["--text", "--bg-subtle", 4.5, "text on bg-subtle"],
	["--muted", "--bg-subtle", 4.5, "muted on bg-subtle"],
	["--text", "--bg-inset", 4.5, "text on bg-inset"],
	["--muted", "--bg-inset", 4.5, "muted on bg-inset"],
	["--heading", "--bg-inset", 4.5, "heading on bg-inset"],
	["--text", "--surface-raised", 4.5, "text on surface-raised"],
	["--muted", "--surface-raised", 4.5, "muted on surface-raised"],
	["--text", "--card-bg", 4.5, "text on card-bg"],
	["--muted", "--card-bg", 4.5, "muted on card-bg"],
	["--text", "--glass-bg", 4.5, "text on glass-bg"],
	["--muted", "--glass-bg", 4.5, "muted on glass-bg"],
	["--on-accent", "--accent", 4.5, "accent solid label"],
	["--on-accent", "--accent-strong", 4.5, "accent solid label hovered"],
	["--on-secondary", "--secondary", 4.5, "secondary solid label"],
	[
		"--on-secondary",
		"--secondary-strong",
		4.5,
		"secondary solid label hovered",
	],
	["--on-neutral", "--neutral", 4.5, "neutral solid label"],
	["--on-neutral", "--neutral-strong", 4.5, "neutral solid label hovered"],
	["--on-success", "--success", 4.5, "success solid label"],
	["--on-success", "--success-strong", 4.5, "success solid label hovered"],
	["--on-warning", "--warning", 4.5, "warning solid label"],
	["--on-warning", "--warning-strong", 4.5, "warning solid label hovered"],
	["--on-danger", "--danger", 4.5, "danger solid label"],
	["--on-danger", "--danger-strong", 4.5, "danger solid label hovered"],
	["--on-info", "--info", 4.5, "info solid label"],
	["--on-info", "--info-strong", 4.5, "info solid label hovered"],
	["--text", "--accent-soft", 4.5, "accent soft text"],
	["--text", "--accent-soft-hover", 4.5, "accent soft text hovered"],
	["--text", "--secondary-soft", 4.5, "secondary soft text"],
	["--text", "--secondary-soft-hover", 4.5, "secondary soft text hovered"],
	["--text", "--neutral-soft", 4.5, "neutral soft text"],
	["--text", "--neutral-soft-hover", 4.5, "neutral soft text hovered"],
	["--success-text", "--success-soft", 4.5, "success soft text"],
	["--success-text", "--success-soft-hover", 4.5, "success soft text hovered"],
	["--warning-text", "--warning-soft", 4.5, "warning soft text"],
	["--warning-text", "--warning-soft-hover", 4.5, "warning soft text hovered"],
	["--danger-text", "--danger-soft", 4.5, "danger soft text"],
	["--danger-text", "--danger-soft-hover", 4.5, "danger soft text hovered"],
	["--info-text", "--info-soft", 4.5, "info soft text"],
	["--info-text", "--info-soft-hover", 4.5, "info soft text hovered"],
	["--accent-strong", "--accent-soft", 4.5, "soft primary label"],
	["--secondary-strong", "--secondary-soft", 4.5, "soft secondary label"],
	["--success-text", "--success-bg", 4.5, "success alert"],
	["--warning-text", "--warning-bg", 4.5, "warning alert"],
	["--danger-text", "--danger-bg", 4.5, "danger alert"],
	["--info-text", "--info-bg", 4.5, "info alert"],
	["--accent-strong", "--bg", 4.5, "outline primary label"],
	["--secondary-strong", "--bg", 4.5, "outline secondary label"],
	["--success-text", "--bg", 4.5, "outline success label"],
	["--warning-text", "--bg", 4.5, "outline warning label"],
	["--danger-text", "--bg", 4.5, "outline danger label"],
	["--info-text", "--bg", 4.5, "outline info label"],
	["--accent", "--bg", 3.0, "focus ring"],
	["--border-focus", "--bg", 3.0, "focus border"],
	["--border-strong", "--bg", 3.0, "strong border"],
];

function defaultTargets() {
	const dir = ["src/styles/themes", "styles/themes"].find((d) => existsSync(d));
	if (!dir) return [];
	return readdirSync(dir)
		.filter((file) => file.endsWith(".css"))
		.map((file) => join(dir, file))
		.sort();
}

const targets = process.argv.slice(2).length
	? process.argv.slice(2)
	: defaultTargets();
if (targets.length === 0) {
	console.error(
		"No theme found. Pass a path: node check-contrast.mjs path/to/theme.css",
	);
	process.exit(1);
}

function readOptions(themePath) {
	const optionsPath = themePath.replace(/\.css$/, ".contrast.json");
	if (!existsSync(optionsPath)) return { layers: [], pairs: [], accept: [] };
	const options = JSON.parse(readFileSync(optionsPath, "utf8"));
	const accept = options.accept ?? [];
	// An exception without a reason is a hidden failure, so it fails the run instead.
	const unexplained = accept.filter((entry) => !entry.reason?.trim());
	if (unexplained.length) {
		console.error(
			`FAIL ${optionsPath}: every accepted pair needs a reason (${unexplained
				.map((entry) => `${entry.fg} on ${entry.bg}`)
				.join(", ")})`,
		);
		process.exit(1);
	}
	const layers = (options.layers ?? []).map((layer) =>
		join(dirname(optionsPath), layer),
	);
	return { layers, pairs: options.pairs ?? [], accept };
}

let failed = false;
for (const path of targets) {
	const name = path
		.split("/")
		.pop()
		.replace(/\.css$/, "");
	const options = readOptions(path);
	/* Layers win over the theme in the order given, as the app's own imports do. */
	const theme = [path, ...options.layers].map(parse).reduce((under, over) => ({
		light: { ...under.light, ...over.light },
		dark: { ...under.dark, ...over.dark },
	}));
	let themeFailed = false;
	for (const scope of ["light", "dark"]) {
		const base = resolve("--bg", scope, theme);
		if (!base || base[3] < 1) {
			console.error(
				`FAIL ${name}/${scope}: --bg must resolve to an opaque colour`,
			);
			failed = themeFailed = true;
			continue;
		}
		for (const [fg, bg, need, label] of [...PAIRS, ...options.pairs]) {
			const f = resolve(fg, scope, theme);
			const b = resolve(bg, scope, theme);
			if (!f || !b) {
				console.error(
					`FAIL ${name}/${scope} ${label}: ${f ? bg : fg} does not resolve`,
				);
				failed = themeFailed = true;
				continue;
			}
			const measured = ratio(f, b, base);
			const accepted = options.accept.find(
				(entry) => entry.fg === fg && entry.bg === bg,
			);
			if (measured < need && accepted) {
				console.info(
					`ACCEPTED ${name}/${scope} ${label}: ${measured.toFixed(2)} < ${need} (${accepted.reason})`,
				);
			} else if (measured < need) {
				console.error(
					`FAIL ${name}/${scope} ${label}: ${measured.toFixed(2)} < ${need}`,
				);
				failed = themeFailed = true;
			}
		}
	}
	if (!themeFailed) console.info(`${name}: contrast ok`);
}
process.exit(failed ? 1 : 0);
