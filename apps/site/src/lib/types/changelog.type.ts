export type ReleasePackage = "cli" | "ui";

export interface ReleaseGroup {
  /** "Major changes", "Minor changes" or "Patch changes". */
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
  /** The day the version landed, as YYYY-MM-DD, when git can tell. */
  date: string | null;
  groups: ReleaseGroup[];
}
