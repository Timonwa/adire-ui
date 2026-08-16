import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

/* Stories ARE the component tests: the storybook project renders every story
   in a real browser and runs its play function; a11y violations fail the run. */
export default defineConfig({
	test: {
		projects: [
			{
				plugins: [
					storybookTest({
						configDir: fileURLToPath(new URL("./.storybook", import.meta.url)),
					}),
				],
				test: {
					name: "storybook",
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						instances: [{ browser: "chromium" }],
					},
					setupFiles: [".storybook/vitest.setup.ts"],
				},
			},
		],
	},
});
