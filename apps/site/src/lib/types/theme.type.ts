export interface ThemeColor {
  hex: string;
  name: string;
}

/** The faces a theme's font stacks name, in plain words, such as "Rounded" or "System font". */
export interface ThemeFonts {
  headings: string;
  body: string;
}

/** A theme the release ships, as its file's header describes it. */
export interface ReleaseTheme {
  /** The name `npx adire theme <name>` takes. */
  name: string;
  title: string;
  /** The style it's built on, such as "Soft"; null when the header doesn't say. */
  style: string | null;
  /** What the style sets, such as "gentle corners, quiet type, slow motion"; null for a style the site doesn't know. */
  styleNote: string | null;
  colors: ThemeColor[];
  fonts: ThemeFonts | null;
  /** What it suits, from the header's "Suits …" line; null when there isn't one. */
  suits: string | null;
  /** Its theme builder preset code; null when the header doesn't give one. */
  preset: string | null;
  /** The theme `npx adire init` installs. */
  isDefault: boolean;
}
