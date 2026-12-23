/**
 * A theme file made to apply inside one element instead of the page: its @theme blocks and
 * :root become that element, and its dark blocks key off the element's own data-mode. The
 * preview always sets data-mode, so the device's own setting never leaks in.
 */
export function scopeTheme(css: string, scope: string): string {
  return (
    css
      .replace(/@theme(\s+inline)?\s*\{/g, `${scope} {`)
      .replace(/:root/g, scope)
      .replace(/^(\s*)\[data-mode=/gm, `$1${scope}[data-mode=`) +
    /* The page sets the app's fonts; the preview shows the theme's own stacks. */
    `\n${scope} { --font-family: initial; --font-family-display: initial; }\n`
  );
}
