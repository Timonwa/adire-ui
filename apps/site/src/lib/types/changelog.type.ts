export type ReleasePackage = "cli" | "ui";

export interface ReleaseGroup {
  /** The heading over the changes, such as "Minor changes", or "" for text above the first one. */
  title: string;
  /** Each change as Markdown text, with its `code` marks kept and each point under it on a line of its own, after "- ". */
  items: string[];
}

export interface Release {
  id: string;
  pkg: ReleasePackage;
  /** "adire-ui 0.3.1" or "adire-ui-registry 0.4.1". */
  name: string;
  version: string;
  /** The day the release was published, as YYYY-MM-DD, when GitHub gives it. */
  date: string | null;
  groups: ReleaseGroup[];
}
