import type { FooterColumn, SiteNavLink } from "@/lib/types";
import { CONTRIBUTING_URL, STORYBOOK_URL, ROUTES } from "@/lib/config";

export const MAIN_NAV: SiteNavLink[] = [
  { title: "Docs", href: ROUTES.docs.root, section: "docs" },
  {
    title: "Components",
    href: ROUTES.docs.allComponents,
    section: "components",
  },
  { title: "CLI", href: "/docs/cli", section: "cli" },
  { title: "Create", href: ROUTES.site.builder, section: "create" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Docs",
    links: [
      { title: "Get started", href: ROUTES.docs.installation },
      { title: "Theming", href: "/docs/theming" },
      { title: "CLI", href: "/docs/cli" },
      { title: "Guides", href: "/docs/guides/connect-your-router" },
    ],
  },
  {
    title: "Library",
    links: [
      { title: "Base", href: "/docs/base" },
      { title: "Components", href: ROUTES.docs.allComponents },
      { title: "Styles", href: "/docs/theming/styles" },
    ],
  },
  {
    title: "Tools",
    links: [
      { title: "Theme builder", href: ROUTES.site.builder },
      { title: "Storybook", href: STORYBOOK_URL, external: true },
    ],
  },
  {
    title: "Resources",
    links: [
      { title: "Changelog", href: ROUTES.site.changelog },
      { title: "Figma tokens", href: "/docs/resources/figma-tokens" },
      { title: "llms.txt", href: "/llms.txt", external: true },
      { title: "FAQ", href: "/docs/resources/faq" },
      { title: "Contributing", href: CONTRIBUTING_URL, external: true },
    ],
  },
];
