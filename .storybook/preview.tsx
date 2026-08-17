import type { Decorator, Preview } from "@storybook/react-vite";
import "../registry/styles/globals.css";
import "./preview-themes.css";

/* Dark mode is attribute-driven ([data-theme="dark"] on <html>), so the
   built-in backgrounds addon is disabled — it would fight the token model.
   The toolbar toggle below drives the attribute instead. */
const withTheme: Decorator = (Story, context) => {
	document.documentElement.setAttribute(
		"data-theme",
		context.globals.theme ?? "light",
	);
	document.documentElement.setAttribute(
		"data-brand",
		context.globals.brand ?? "lilac",
	);
	document.documentElement.style.background = "var(--color-bg)";
	return <Story />;
};

const preview: Preview = {
	globalTypes: {
		theme: {
			description: "Color theme",
			toolbar: {
				title: "Theme",
				icon: "mirror",
				items: ["light", "dark"],
				dynamicTitle: true,
			},
		},
		brand: {
			description: "Brand theme",
			toolbar: {
				title: "Brand",
				icon: "paintbrush",
				items: ["ember", "lilac", "ocean", "slate"],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { theme: "light", brand: "lilac" },
	decorators: [withTheme],
	parameters: {
		options: {
			/* Tiers in a fixed order, stories in the order their file declares them —
			   no `method: "alphabetical"`, which would scramble every file's reading
			   order (a story called "All pages fit" landing above "Default"). */
			storySort: {
				order: ["Base", "Blocks", "Patterns", "Layouts", "Icons", "Assets"],
			},
		},
		backgrounds: { disable: true },
		/* Accessibility violations fail the test run — a11y is part of "done". */
		a11y: { test: "error" },
	},
	tags: ["autodocs"],
};

export default preview;
