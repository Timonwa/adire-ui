export type ReleasePackage = "cli" | "ui";

export interface ReleaseGroup {
  /** "Major changes", "Minor changes" or "Patch changes". */
  title: string;
  /** Each change as one line of Markdown text, with its `code` marks kept. */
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
