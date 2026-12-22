import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

const registry = (path: string) =>
  fileURLToPath(new URL(`../../packages/registry/${path}`, import.meta.url));

const browser = () => ({
  enabled: true,
  provider: playwright(),
  headless: true,
  instances: [{ browser: "chromium" as const }],
});

/* Stories ARE the component tests: the storybook project renders every story
   in a real browser and runs its play function; a11y violations fail the run. */
export default defineConfig({
  test: {
    /* Coverage measures the components, not the stories that exercise them: a
		   story file is the test, so counting it would report its own execution. */
    coverage: {
      provider: "v8",
      include: [`${registry("src")}/**/*.{ts,tsx}`],
      exclude: [
        `${registry("src")}/**/*.stories.tsx`,
        `${registry("src")}/**/*.test.ts`,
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
        test: {
          name: "storybook",
          browser: browser(),
          setupFiles: ["./.storybook/vitest.setup.ts"],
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
        test: {
          name: "storybook-styles",
          include: ["tests/**/*.test.ts"],
          environment: "node",
        },
      },
    ],
  },
});
