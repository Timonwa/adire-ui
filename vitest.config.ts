import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

/* Stories ARE the component tests: the storybook project renders every story
   in a real browser and runs its play function; a11y violations fail the run. */
export default defineConfig({
	test: {
		/* Coverage measures the components, not the stories that exercise them: a
		   story file is the test, so counting it would report its own execution. */
		coverage: {
			provider: "v8",
			include: ["registry/**/*.{ts,tsx}"],
			exclude: [
				"registry/**/*.stories.tsx",
				"registry/**/*.test.ts",
				"registry/styles/**",
			],
			reporter: ["text", "html"],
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
					include: ["registry/**/*.stories.tsx"],
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						instances: [{ browser: "chromium" }],
					},
					setupFiles: [".storybook/vitest.setup.ts"],
				},
			},
			{
				/* Unit tests for non-visual logic — stories cover everything visual. */
				resolve: {
					alias: {
						"@/lib/utils/cn": fileURLToPath(
							new URL("./registry/lib/cn.ts", import.meta.url),
						),
						"@/lib/utils/scales": fileURLToPath(
							new URL("./registry/lib/scales.ts", import.meta.url),
						),
						"@/components/ui": fileURLToPath(
							new URL("./registry", import.meta.url),
						),
					},
				},
				test: {
					name: "unit",
					include: ["registry/**/*.test.ts"],
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						instances: [{ browser: "chromium" }],
					},
				},
			},
		],
	},
});
