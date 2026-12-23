import type { DocsGroup, DocsLink } from "@/lib/types";
import { CONTRIBUTING_URL, STORYBOOK_URL, ROUTES } from "@/lib/config";

const FRAMEWORKS = [
  { title: "Next.js", slug: "next-js" },
  { title: "Vite", slug: "vite" },
  { title: "React Router", slug: "react-router" },
  { title: "TanStack Start", slug: "tanstack-start" },
  { title: "Astro", slug: "astro" },
];

const frameworkLinks = (base: string): DocsLink[] =>
  FRAMEWORKS.map((framework) => ({
    title: framework.title,
    href: `${base}/${framework.slug}`,
  }));

export const INTRODUCTION: DocsLink = { title: "Introduction", href: "/docs" };

/** The whole docs sidebar as written. The shell shows only the links whose pages exist. */
export const DOCS_GROUPS: DocsGroup[] = [
  {
    id: "get-started",
    title: "Get started",
    links: [
      { title: "Installation", href: "/docs/installation" },
      {
        title: "Start a new app",
        href: "/docs/start-new",
        children: frameworkLinks("/docs/start-new"),
      },
      {
        title: "Add to an existing app",
        href: "/docs/add-existing",
        children: frameworkLinks("/docs/add-existing"),
      },
      { title: "Install in a monorepo", href: "/docs/monorepo" },
      { title: "Add your first component", href: "/docs/first-component" },
      {
        title: "Install and update components",
        href: "/docs/install-and-update",
      },
      { title: "Use Adire with AI tools", href: "/docs/ai-tools" },
    ],
  },
  {
    id: "theming",
    title: "Theming",
    links: [
      { title: "How theming works", href: "/docs/theming" },
      { title: "Styles", href: "/docs/theming/styles" },
      { title: "Make your own theme", href: "/docs/theming/make-your-own" },
      { title: "Use your own fonts", href: "/docs/theming/fonts" },
      {
        title: "Customize with overrides.css",
        href: "/docs/theming/overrides",
      },
      { title: "Token reference", href: "/docs/theming/tokens" },
    ],
  },
  {
    id: "theme-modes",
    title: "Theme modes",
    links: [
      { title: "Set up modes", href: "/docs/theme-modes" },
      { title: "ThemeScript", href: "/docs/theme-modes/theme-script" },
      {
        title: "ThemeModeProvider",
        href: "/docs/theme-modes/theme-mode-provider",
      },
      { title: "ThemeToggle", href: "/docs/theme-modes/theme-toggle" },
      {
        title: "Keep the reader's choice",
        href: "/docs/theme-modes/keep-the-choice",
      },
      { title: "High contrast", href: "/docs/theme-modes/high-contrast" },
    ],
  },
  {
    id: "cli",
    title: "CLI",
    links: [
      { title: "Overview", href: "/docs/cli" },
      ...[
        "init",
        "add",
        "remove",
        "theme",
        "list",
        "diff",
        "check",
        "build",
      ].map((command) => ({ title: command, href: `/docs/cli/${command}` })),
      { title: "adire.json", href: "/docs/cli/adire-json" },
      { title: "Registry", href: "/docs/cli/registry" },
    ],
  },
  {
    id: "guides",
    title: "Guides",
    links: [
      {
        title: "Connect your router",
        href: "/docs/guides/connect-your-router",
      },
      { title: "Use your image component", href: "/docs/guides/images" },
      { title: "Build forms", href: "/docs/guides/forms" },
      { title: "Show data in a table", href: "/docs/guides/tables" },
      { title: "Style a component's parts", href: "/docs/guides/style-parts" },
      { title: "Change default text", href: "/docs/guides/default-text" },
      { title: "Server components", href: "/docs/guides/server-components" },
      { title: "Right-to-left layouts", href: "/docs/guides/right-to-left" },
      { title: "Accessibility", href: "/docs/guides/accessibility" },
    ],
  },
  /* Each tier's components are added from the registry when the sidebar is built
     (lib/server/data/docs.data.ts), after its overview. */
  {
    id: "base",
    title: "Base",
    links: [{ title: "Overview", href: "/docs/base" }],
  },
  {
    id: "components",
    title: "Components",
    links: [{ title: "Overview", href: "/docs/components" }],
  },
  {
    id: "utilities",
    title: "Utilities",
    links: [
      { title: "Overview", href: "/docs/utilities" },
      { title: "cn", href: "/docs/utilities/cn" },
      { title: "scales", href: "/docs/utilities/scales" },
      { title: "number", href: "/docs/utilities/number" },
      { title: "refs", href: "/docs/utilities/refs" },
      { title: "useListControls", href: "/docs/utilities/use-list-controls" },
      { title: "useAnchoredPanel", href: "/docs/utilities/use-anchored-panel" },
      { title: "useDismiss", href: "/docs/utilities/use-dismiss" },
      { title: "useEscapeKey", href: "/docs/utilities/use-escape-key" },
      { title: "useReturnFocus", href: "/docs/utilities/use-return-focus" },
      { title: "useModalDialog", href: "/docs/utilities/use-modal-dialog" },
    ],
  },
  {
    id: "resources",
    title: "Resources",
    links: [
      { title: "Changelog", href: ROUTES.site.changelog },
      { title: "Figma tokens", href: "/docs/resources/figma-tokens" },
      { title: "Storybook", href: STORYBOOK_URL, external: true },
      { title: "llms.txt", href: "/llms.txt", external: true },
      { title: "Contributing", href: CONTRIBUTING_URL, external: true },
      { title: "FAQ", href: "/docs/resources/faq" },
    ],
  },
];
