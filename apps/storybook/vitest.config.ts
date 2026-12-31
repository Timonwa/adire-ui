import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import type { BrowserCommand } from "vitest/node";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { PASSES, PASS_NAMES, isPassName } from "./.storybook/passes.ts";

const registry = (path: string) =>
  fileURLToPath(new URL(`../../packages/registry/${path}`, import.meta.url));

const passName = process.env.ADIRE_UI_PASS ?? "light";
if (!isPassName(passName)) {
  throw new Error(
    `ADIRE_UI_PASS="${passName}" is not a pass. Use one of: ${PASS_NAMES.join(", ")}.`,
  );
}
const pass = PASSES[passName];

const browser = (
  name: (typeof pass)["browser"] = "chromium",
  contextOptions: (typeof pass)["context"] = {},
) => ({
  enabled: true,
  provider: playwright({ contextOptions }),
  headless: true,
  instances: [{ browser: name }],
});

/* Moves the real pointer off the page. Linux Chromium can start with it resting over the
   top corner, where it hovers whatever a story renders there and opens tooltips. */
const parkPointer: BrowserCommand<[]> = async ({ page }) => {
  await page.mouse.move(-10, -10);
};

/* Stories ARE the component tests: the storybook project renders every story
   in a real browser and runs its play function; a11y violations fail the run.
   ADIRE_UI_PASS picks the mode, direction, style or browser it runs in (.storybook/passes.ts);
   one project read from the environment, not one per pass, because Storybook's own
   Run tests button fails on two storybook projects (storybookjs/storybook#37109). */
export default defineConfig({
  test: {
    /* Coverage measures the components, not the stories that exercise them: a
		   story file is the test, so counting it would report its own execution. */
    coverage: {
      provider: "v8",
      /* The registry sits outside this folder, and without this nothing is measured. */
      allowExternal: true,
      include: [`${registry("src")}/**/*.{ts,tsx}`],
      exclude: [
        `${registry("src")}/**/*.stories.tsx`,
        `${registry("src")}/**/*.test.ts`,
        `${registry("src")}/**/*.d.ts`,
        `${registry("src")}/css/**`,
      ],
      reporter: ["text", "html"],
      /* A ratchet at where the suite stands, so coverage cannot quietly slide.
			   Raise these when they are comfortably beaten; never lower them to pass. */
      thresholds: {
        statements: 93,
        branches: 91,
        functions: 90,
        lines: 94,
      },
    },
    projects: [
      {
        plugins: [
          storybookTest({
            configDir: fileURLToPath(new URL("./.storybook", import.meta.url)),
          }),
        ],
        define: { __ADIRE_UI_PASS__: JSON.stringify(passName) },
        test: {
          name: "storybook",
          /* Chromium only: it's where the pointer hovers, and moving it in Firefox can take
             focus from a story running in another window. */
          setupFiles:
            pass.browser === "chromium" ? ["./tests/park-pointer.ts"] : [],
          browser: {
            ...browser(pass.browser, pass.context),
            commands: { parkPointer },
          },
        },
      },
      {
        /* Unit tests for the registry's non-visual logic, in a real browser. */
        resolve: {
          alias: {
            "@/lib/utils/cn": registry("src/lib/cn.ts"),
            "@/lib/utils/scales": registry("src/lib/scales.ts"),
            "@/lib/utils/number": registry("src/lib/number.ts"),
            "@/lib/utils/refs": registry("src/lib/refs.ts"),
            "@/lib/utils/button-classes": registry("src/lib/button-classes.ts"),
            "@/lib/utils/dom": registry("src/lib/dom.ts"),
            "@/lib/utils/state": registry("src/lib/state.ts"),
            "@/lib/utils/focus": registry("src/lib/focus.ts"),
            "@/lib/utils/anchor": registry("src/lib/anchor.ts"),
            "@/lib/utils/dismiss": registry("src/lib/dismiss.ts"),
            "@/ui": registry("src"),
          },
        },
        test: {
          name: "unit",
          dir: registry("src"),
          include: ["**/*.test.ts"],
          browser: browser(),
        },
      },
      {
        /* What a screen reader says for each component, from its stories, through
           Guidepup's virtual screen reader. Kept out of the stories so they don't ship. */
        resolve: {
          alias: {
            "@/lib/utils/cn": registry("src/lib/cn.ts"),
            "@/lib/utils/scales": registry("src/lib/scales.ts"),
            "@/lib/utils/number": registry("src/lib/number.ts"),
            "@/lib/utils/refs": registry("src/lib/refs.ts"),
            "@/lib/utils/button-classes": registry("src/lib/button-classes.ts"),
            "@/lib/utils/dom": registry("src/lib/dom.ts"),
            "@/lib/utils/state": registry("src/lib/state.ts"),
            "@/lib/utils/focus": registry("src/lib/focus.ts"),
            "@/lib/utils/anchor": registry("src/lib/anchor.ts"),
            "@/lib/utils/dismiss": registry("src/lib/dismiss.ts"),
            "@/ui": registry("src"),
          },
        },
        test: {
          name: "screen-reader",
          include: ["tests/screen-reader/**/*.test.tsx"],
          browser: browser(),
        },
      },
      {
        test: {
          name: "storybook-styles",
          include: ["tests/**/*.test.ts"],
          environment: "node",
        },
      },
    ],
  },
});
