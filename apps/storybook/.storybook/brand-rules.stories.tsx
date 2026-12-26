import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AdireUiLogo,
  AdireUiLogoArtwork,
  LOGO_VIEWBOX,
  MARK_RADIUS,
  MARK_SIZE,
  RING_RADII,
  RING_STROKE_WIDTH,
  WORDMARK_PATH,
} from "@adire-ui/brand";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Foundations/Brand/Rules",
  parameters: { layout: "fullscreen" },
  globals: { mode: "light" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* Clear space is the inner ring's outer diameter, as a share of the mark's height. */
const CLEAR_SPACE_RATIO =
  (2 * (Math.min(...RING_RADII) + RING_STROKE_WIDTH / 2)) / MARK_SIZE;
const PREVIEW_HEIGHT = 48;

/** Clear space, minimum sizes, and what never to do to the logo. */
export const Rules: Story = {
  render: () => (
    <Page>
      <Section
        title="Clear space"
        description="Keep empty space on every side of the logo at least as wide as the inner ring, about a third of the mark's height. Nothing else goes in it."
      >
        <div className="flex justify-center rounded-lg border border-border bg-surface-raised p-8">
          <div
            className="border-2 border-dashed border-info"
            style={{ padding: PREVIEW_HEIGHT * CLEAR_SPACE_RATIO }}
          >
            <AdireUiLogo height={PREVIEW_HEIGHT} />
          </div>
        </div>
      </Section>
      <Section
        title="Minimum size"
        description="The logo is never shorter than 20px, where the name is 12.5px. Below that, use the icon on its own, down to 16px for a favicon."
      >
        <div className="flex flex-wrap items-end gap-8 rounded-lg border border-border bg-surface-raised p-8">
          <figure className="flex flex-col items-start gap-2">
            <AdireUiLogo height={20} />
            <figcaption className="text-xs text-muted">Logo, 20px</figcaption>
          </figure>
          <figure className="flex flex-col items-start gap-2">
            <AdireUiLogo variant="icon" height={16} />
            <figcaption className="text-xs text-muted">Icon, 16px</figcaption>
          </figure>
        </div>
      </Section>
      <Section
        title="Don't"
        description="Use the file drawn for the background instead of changing the logo to suit it."
      >
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface-raised p-4">
            <div className="flex h-20 items-center justify-center">
              <svg
                viewBox={LOGO_VIEWBOX}
                preserveAspectRatio="none"
                className="h-8 w-48"
                aria-hidden="true"
              >
                <AdireUiLogoArtwork />
              </svg>
            </div>
            <p className="text-sm font-medium text-danger-text">
              Stretch or squash it
            </p>
          </li>
          <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface-raised p-4">
            <div className="flex h-20 items-center justify-center">
              {/* Theme colors change with the theme; the logo's never do. */}
              <svg
                viewBox={LOGO_VIEWBOX}
                className="h-8 w-auto"
                aria-hidden="true"
              >
                <rect
                  width={MARK_SIZE}
                  height={MARK_SIZE}
                  rx={MARK_RADIUS}
                  className="fill-accent"
                />
                <g
                  fill="none"
                  strokeWidth={RING_STROKE_WIDTH}
                  className="stroke-on-accent"
                >
                  {RING_RADII.map((radius) => (
                    <circle
                      key={radius}
                      cx={MARK_SIZE / 2}
                      cy={MARK_SIZE / 2}
                      r={radius}
                    />
                  ))}
                </g>
                <path d={WORDMARK_PATH} className="fill-accent" />
              </svg>
            </div>
            <p className="text-sm font-medium text-danger-text">
              Color it with a theme&apos;s colors
            </p>
          </li>
          <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface-raised p-4">
            <div className="flex h-20 items-center justify-center rounded-md bg-[repeating-linear-gradient(45deg,var(--color-warning),var(--color-warning)_8px,var(--color-info)_8px,var(--color-info)_16px)]">
              <AdireUiLogo height={28} label="" />
            </div>
            <p className="text-sm font-medium text-danger-text">
              Put it on a busy background
            </p>
          </li>
          <li className="flex flex-col gap-3 rounded-lg border border-border bg-surface-raised p-4">
            <div className="flex h-20 items-center justify-center gap-2">
              <AdireUiLogo variant="icon" height={28} label="" />
              <span className="font-serif text-xl text-heading">Adire UI</span>
            </div>
            <p className="text-sm font-medium text-danger-text">
              Set the name in live text or another typeface
            </p>
          </li>
        </ul>
      </Section>
    </Page>
  ),
};
