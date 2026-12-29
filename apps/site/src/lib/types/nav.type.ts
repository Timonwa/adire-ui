export interface SiteNavLink {
  title: string;
  href: string;
  /** Which section of the site the link stands for, so the navbar can mark it current. */
  section: "docs" | "components" | "cli" | "guides" | "create" | "blog";
}

export interface FooterColumn {
  title: string;
  links: { title: string; href: string; external?: boolean }[];
}
