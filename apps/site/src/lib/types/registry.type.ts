export type Tier = "base" | "components";

export interface ComponentEntry {
  /** The registry item's name, which is also its file name and its page's slug. */
  name: string;
  /** The component's export name, as the docs and Storybook show it. */
  title: string;
  description: string;
  tier: Tier;
  /** The file's path inside packages/registry. */
  path: string;
}
