export type Tier = "base" | "composites";

export interface ComponentEntry {
  /** The name `npx adire-ui add` takes and a docs block's `item` names: "button", or "@adire-ui-firebase/data-table" for another registry's item. */
  item: string;
  /** The item's name in its registry; for Adire UI's own items, also its file name and its page's slug. */
  name: string;
  /** The component's export name, as the docs and Storybook show it. */
  title: string;
  description: string;
  tier: Tier;
  /** The file's path inside packages/registry. */
  path: string;
  /** A file that supports other components, such as a shared internal or a hook's file, with no page or story of its own. */
  support: boolean;
}
