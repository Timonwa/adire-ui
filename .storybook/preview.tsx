import type { Decorator, Preview } from "@storybook/react-vite";
import "./app.css";
import "./preview-themes.css";

/* Dark mode is attribute-driven ([data-mode="dark"] on <html>), so the
   built-in backgrounds addon is disabled — it would fight the token model.
   The toolbar toggle below drives the attribute instead. */
const withTheme: Decorator = (Story, context) => {
  document.documentElement.setAttribute(
    "data-mode",
    context.globals.mode ?? "light",
  );
  document.documentElement.setAttribute(
    "data-theme",
    context.globals.theme ?? "lilac",
  );
  document.documentElement.style.background = "var(--color-bg)";
  return <Story />;
};

const preview: Preview = {
  globalTypes: {
    mode: {
      description: "Light or dark",
      toolbar: {
        title: "Mode",
        icon: "mirror",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Theme picker",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: ["ember", "lilac", "ocean", "slate", "template"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { mode: "light", theme: "lilac" },
  decorators: [withTheme],
  parameters: {
    options: {
      /* Tiers in a fixed order, the groups under them alphabetical, and stories
			   in the order their file declares them. Storybook's own `order` array does
			   all three: a nested array orders the level below its parent, and anything
			   unlisted follows. `method: "alphabetical"` is not used, since it sorts the
			   stories too and throws out each file's reading order. */
      storySort: {
        order: [
          "Foundations",
          ["Colors", "Typography", "Prose", "Spacing", "Elevation", "Motion"],
          "Base",
          [
            "Disclosure",
            "Display",
            "Feedback",
            "Forms",
            "Navigation",
            "Overlay",
          ],
          "Components",
          [
            "Disclosure",
            "Display",
            "Feedback",
            "Forms",
            "Navigation",
            "Overlay",
          ],
          "Patterns",
          "Layouts",
          "Icons",
          "Assets",
        ],
      },
    },
    backgrounds: { disable: true },
    /* Accessibility violations fail the test run — a11y is part of "done". */
    a11y: { test: "error" },
  },
  tags: ["autodocs"],
};

export default preview;
