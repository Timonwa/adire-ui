import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page, Section } from "./foundation-shared";

const ELEVATIONS = [
  ["shadow-1", "A rule with depth: a hovered row, a segmented control's thumb"],
  ["shadow-2", "A raised card, a floating button"],
  ["shadow-3", "Panels that leave the page: dropdowns, popovers, drawers"],
  ["shadow-4", "The furthest layer: a modal"],
] as const;

const PURPOSE = [
  ["shadow-hover", "What a lifted card gains under the pointer"],
  ["shadow-cta", "The one button on a page that matters"],
  ["shadow-cta-hover", "That button, hovered"],
  ["shadow-glass", "A translucent surface over content"],
] as const;

const Z_INDEX = [
  ["z-(--z-sticky)", "--z-sticky", "Navbar, section nav, pinned headers"],
  [
    "z-(--z-dropdown)",
    "--z-dropdown",
    "Menus and selects, over the sticky bar",
  ],
  ["z-(--z-overlay)", "--z-overlay", "The scrim behind a modal layer"],
  ["z-(--z-modal)", "--z-modal", "Dialogs and drawers"],
  ["z-(--z-popover)", "--z-popover", "A popover opened from inside a modal"],
  ["z-(--z-toast)", "--z-toast", "Toasts and the skip link, over everything"],
] as const;

const meta = {
  title: "Foundations/Elevation",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shadows in four steps, plus the ones named for what they sit on. */
export const Shadows: Story = {
  render: () => (
    <Page>
      <Section
        title="Elevation"
        description="Shadows that show how far something sits above the page, in four steps. All four come from one depth setting and are tinted with the brand color rather than gray. A Card has no shadow unless asked; floating panels use step 3."
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {ELEVATIONS.map(([shadow, use]) => (
            <div key={shadow} className="flex flex-col gap-3">
              <div
                className={`${shadow} h-24 rounded-lg border border-border bg-surface`}
              />
              <div className="text-xs leading-snug">
                <div className="font-mono text-text">{shadow}</div>
                <div className="text-muted">{use}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Named shadows"
        description="Shadows named for what they are on, not for how high they sit."
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {PURPOSE.map(([shadow, use]) => (
            <div key={shadow} className="flex flex-col gap-3">
              <div
                className={`${shadow} h-24 rounded-lg border border-border bg-surface`}
              />
              <div className="text-xs leading-snug">
                <div className="font-mono text-text">{shadow}</div>
                <div className="text-muted">{use}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/** The stacking order: six named layers, each above the one it must never fight. */
export const ZIndex: Story = {
  render: () => (
    <Page>
      <Section
        title="Z-index"
        description="The stacking order. Six named layers, a hundred apart, so overlays never fight each other and an app has room in between for its own. Always use the token, never a raw number."
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_28rem]">
          <ol className="flex flex-col gap-2">
            {Z_INDEX.map(([utility, token, use]) => (
              <li
                key={token}
                className="grid grid-cols-[10rem_1fr] items-baseline gap-4 border-b border-border py-2 text-sm"
              >
                <span className="font-mono text-xs text-text">{utility}</span>
                <span className="text-muted">{use}</span>
              </li>
            ))}
          </ol>
          {/* bg-surface is see-through; an opaque fill shows each layer covering the last. */}
          <div
            aria-hidden="true"
            className="relative h-60 rounded-lg border border-border bg-bg-subtle"
          >
            {Z_INDEX.map(([utility, token], index) => (
              <div
                key={token}
                className={`${utility} absolute flex h-20 w-28 items-start rounded-md border border-border bg-surface-raised px-2 py-1.5 shadow-3`}
                style={{
                  top: `${index * 1.75 + 0.5}rem`,
                  left: `${index * 3.75 + 0.5}rem`,
                }}
              >
                <span className="font-mono text-2xs font-medium text-text">
                  {token.replace("--z-", "")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </Page>
  ),
};
