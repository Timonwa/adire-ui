import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
	framework: "@storybook/react-vite",
	// Stories are colocated beside each component; the sidebar comes from titles.
	// The second entry documents the library rather than a component: it leans on
	// Storybook-only scaffolding ([data-theme] scoping), so it never ships.
	stories: ["../registry/**/*.stories.@(ts|tsx)", "./*.stories.@(ts|tsx)"],
	addons: [
		"@storybook/addon-a11y",
		"@storybook/addon-vitest",
		"@storybook/addon-docs",
	],
	viteFinal: (viteConfig) => {
		viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss()];
		// Registry source imports consumer paths (@/components/ui/...); mirror
		// them locally so components, stories, and tests resolve unchanged.
		viteConfig.resolve = {
			...viteConfig.resolve,
			alias: {
				...viteConfig.resolve?.alias,
				"@/lib/utils/cn": fileURLToPath(
					new URL("../registry/lib/cn.ts", import.meta.url),
				),
				"@/lib/utils/scales": fileURLToPath(
					new URL("../registry/lib/scales.ts", import.meta.url),
				),
				"@/components/ui": fileURLToPath(
					new URL("../registry", import.meta.url),
				),
			},
		};
		return viteConfig;
	},
};

export default config;
