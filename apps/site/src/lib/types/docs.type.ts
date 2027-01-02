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
  /** The folder its pages are in, which several groups can share. */
  folder: string;
  title: string;
  /** Listed under a divider with no heading, as a section's only group or a few loose links. */
  flat: boolean;
  links: DocsLink[];
}

/** The sidebar as a reader sees it: the introduction and the groups that hold a page. */
export interface DocsNav {
  introduction: DocsLink | null;
  groups: DocsGroup[];
}
