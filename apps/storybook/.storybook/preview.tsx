import type { Decorator, Preview, StoryContext } from "@storybook/react-vite";
import { PASSES, isPassName, type Pass } from "./passes";
import "./app.css";
import "./preview-themes.css";

/* Set by vitest.config.ts for a test pass; absent in Storybook itself. */
declare const __ADIRE_UI_PASS__: string | undefined;
const passName =
  typeof __ADIRE_UI_PASS__ === "string" ? __ADIRE_UI_PASS__ : "light";
const pass: Pass = isPassName(passName) ? PASSES[passName] : PASSES.light;

/* Mode, direction and style are attributes on <html>, the way an app sets them, so the
   built-in backgrounds addon is disabled: it would fight the token model. The toolbar
   drives the attributes, and a test pass sets their starting values. Every story
   renders in the default theme, the one index.css imports. */
const withPage: Decorator = (Story, context) => {
  const root = document.documentElement;
  root.setAttribute("data-mode", context.globals.mode ?? "light");
  root.setAttribute("dir", context.globals.dir ?? "ltr");
  const style = context.globals.style ?? "default";
  if (style === "default") root.removeAttribute("data-style");
  else root.setAttribute("data-style", style);
  root.style.background = "var(--color-bg)";
  return <Story />;
};

/* A pass whose emulation didn't reach the browser would test light mode under another
   name, so every story fails instead. */
const checkPassMedia = () => {
  const { colorScheme, contrast, forcedColors } = pass.context;
  const expected: [string, boolean][] = [];
  if (colorScheme)
    expected.push(["(prefers-color-scheme: dark)", colorScheme === "dark"]);
  if (contrast)
    expected.push(["(prefers-contrast: more)", contrast === "more"]);
  if (forcedColors)
    expected.push(["(forced-colors: active)", forcedColors === "active"]);
  for (const [query, on] of expected) {
    if (window.matchMedia(query).matches !== on) {
      throw new Error(
        `The "${passName}" pass expects ${query} to be ${on}, but the browser says otherwise.`,
      );
    }
  }
};

/* The app's own code while the controls are untouched. Once one changes, Storybook's live
   version, without the callbacks it writes for the Actions panel. */
const showAppCode = (code: string, context: StoryContext) => {
  const appCode: unknown = context.parameters.appCode;
  const isUntouched = Object.entries(context.args).every(
    ([name, value]) => value === context.initialArgs[name],
  );
  return typeof appCode === "string" && isUntouched
    ? appCode
    : code.replace(/\n\s*\w+=\{(?:function \w*\(\)\s*|\(\) => )\{\}\}/g, "");
};

const preview: Preview = {
  beforeAll: checkPassMedia,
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
    dir: {
      description: "Reading direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
        dynamicTitle: true,
      },
    },
    style: {
      description:
        "The default theme's style, or Compact, the smallest density",
      toolbar: {
        title: "Style",
        icon: "component",
        items: [
          { value: "default", title: "Default" },
          { value: "compact", title: "Compact" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { mode: pass.mode, dir: pass.dir, style: pass.style },
  decorators: [withPage],
  parameters: {
    options: {
      /* Tiers in a fixed order, the groups under them alphabetical, and stories
			   in the order their file declares them. Storybook's own `order` array does
			   all three: a nested array orders the level below its parent, and anything
			   unlisted follows. `method: "alphabetical"` is not used, since it sorts the
			   stories too and throws out each file's reading order. */
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          [
            "Styles",
            "Colors",
            "Typography",
            "Prose",
            "Spacing",
            "Elevation",
            "Motion",
          ],
          "Base",
          [
            "Disclosure",
            "Display",
            "Feedback",
            "Forms",
            "Navigation",
            "Overlay",
          ],
          "Composites",
          [
            "Disclosure",
            "Display",
            "Feedback",
            "Forms",
            "Navigation",
            "Overlay",
          ],
          /* Adire UI's own brand assets, last: nothing in it installs into an app. */
          "Brand",
          ["AdireUiLogo", "Usage", "Rules"],
        ],
      },
    },
    backgrounds: { disable: true },
    docs: { codePanel: true, source: { transform: showAppCode } },
    /* Accessibility violations fail the test run. WCAG 2.2 is listed in full because
       axe runs `target-size` only when `wcag22aa` is asked for. */
    a11y: {
      test: "error",
      options: {
        runOnly: [
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22a",
          "wcag22aa",
          "best-practice",
        ],
        rules: Object.fromEntries(
          pass.skipRules.map((rule) => [rule, { enabled: false }]),
        ),
      },
    },
  },
  tags: ["autodocs"],
};

export default preview;
