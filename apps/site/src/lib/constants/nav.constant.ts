import type { FooterColumn, SiteNavLink } from "@/lib/types";
import {
  CODE_OF_CONDUCT_URL,
  CONTRIBUTING_URL,
  ROUTES,
  SECURITY_URL,
  STORYBOOK_URL,
} from "@/lib/config";

export const MAIN_NAV: SiteNavLink[] = [
  { title: "Docs", href: ROUTES.docs.root, section: "docs" },
  {
    title: "Components",
    href: ROUTES.docs.components,
    section: "components",
  },
  { title: "CLI", href: ROUTES.docs.cli, section: "cli" },
  { title: "Guides", href: ROUTES.docs.guides, section: "guides" },
  { title: "Blog", href: ROUTES.site.blog, section: "blog" },
  { title: "Create", href: ROUTES.site.builder, section: "create" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Docs",
    links: [
      { title: "Set up Adire UI", href: ROUTES.docs.installation },
      { title: "Theming", href: "/docs/theming" },
      { title: "Theme parts", href: "/docs/theme-parts" },
      { title: "Theme modes", href: "/docs/theme-modes" },
      { title: "CLI", href: ROUTES.docs.cli },
      { title: "Guides", href: ROUTES.docs.guides },
      { title: "Integrations", href: "/docs/integrations" },
      { title: "FAQ", href: "/docs/resources/faq" },
    ],
  },
  {
    title: "Library",
    links: [
      { title: "Base", href: "/docs/base" },
      { title: "Composites", href: ROUTES.docs.composites },
      { title: "Utilities", href: "/docs/utilities" },
      { title: "Styles", href: "/docs/theming/styles" },
      { title: "Themes", href: "/docs/theming/themes" },
    ],
  },
  {
    title: "Tools",
    links: [
      { title: "Theme builder", href: ROUTES.site.builder },
      { title: "Storybook", href: STORYBOOK_URL, external: true },
      { title: "Figma variables", href: "/docs/resources/figma-tokens" },
      { title: "MCP server", href: "/docs/get-started/mcp-server" },
    ],
  },
  {
    title: "About Adire UI",
    links: [
      { title: "Blog", href: ROUTES.site.blog },
      // Hidden until the showcase holds more than Adire UI's own site.
      // { title: "Showcase", href: ROUTES.site.showcase },
      { title: "Changelog", href: ROUTES.site.changelog },
      { title: "Contributing", href: CONTRIBUTING_URL, external: true },
      { title: "Code of conduct", href: CODE_OF_CONDUCT_URL, external: true },
      { title: "Security", href: SECURITY_URL, external: true },
    ],
  },
];
