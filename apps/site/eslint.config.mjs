import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Accessibility at error on the site's own code: a page that fails it doesn't ship. Adire's
  // installed parts are held to their own Axe and keyboard tests and must match the library,
  // so they keep Next's defaults. The plugin is already registered by eslint-config-next.
  {
    ignores: ["src/ui/base/**", "src/ui/components/**"],
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // An explicit list role keeps list semantics where Safari drops them for unstyled lists.
      "jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
    },
  },
  {
    rules: {
      // A leading underscore marks a value left unused on purpose, such as a prop pulled out of a spread.
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // Adire's installed parts render the app's own image component through ImageProvider;
    // a plain <img> is their fallback in any framework, so Next's rule doesn't apply there.
    files: ["src/ui/base/**", "src/ui/components/**"],
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // Adire's stories pass alt through spread args, which the rule can't see.
    files: ["src/ui/base/*.stories.tsx", "src/ui/components/*.stories.tsx"],
    rules: { "jsx-a11y/alt-text": "off" },
  },
  {
    // Imports run one way: pages use sections, sections use ui and lib, never back up.
    files: ["src/ui/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/*", "@/app/*"],
              message: "src/ui and src/lib sit below the page sections.",
            },
            {
              group: ["@adire/release/*"],
              message:
                "Only src/components/demo renders the release; the site's own UI imports @/ui/….",
            },
          ],
        },
      ],
    },
  },
  {
    // Demos render the latest release (src/generated/release), never the site's own copies.
    files: [
      "src/components/demo/**",
      "src/components/preview/**",
      "src/app/(preview)/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/ui/base/*", "@/ui/components/*"],
              message:
                "Demos import Adire from @adire/release/…, the latest release, not the site's copies.",
            },
          ],
        },
      ],
    },
  },
  {
    // The site's own UI uses its installed copies; only demos may render the release.
    files: ["src/**"],
    ignores: [
      "src/components/demo/**",
      "src/components/preview/**",
      "src/app/(preview)/**",
      "src/ui/**",
      "src/lib/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@adire/release/*"],
              message:
                "Only src/components/demo renders the release; the site's own UI imports @/ui/….",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by scripts/build-story-code.mjs.
    ".story-code/**",
    "src/generated/**",
  ]),
]);

export default eslintConfig;
