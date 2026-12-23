export interface DocsLink {
  title: string;
  href: string;
  external?: boolean;
  children?: DocsLink[];
}

export interface Heading {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface DocsGroup {
  id: string;
  title: string;
  links: DocsLink[];
}

/** The sidebar as a reader sees it: the introduction and the groups that hold a page. */
export interface DocsNav {
  introduction: DocsLink | null;
  groups: DocsGroup[];
}
