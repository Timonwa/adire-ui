import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, within } from "storybook/test";
import {
  GAP_CLASSES,
  GAP_PX,
  GAPS,
  RADIUS_CLASSES,
  RADIUS_STEPS,
  SIZES,
  FIELD_HEIGHT_CLASSES,
} from "@/lib/utils/scales";
import { Page, Section, useResolvedStyle } from "./foundation-shared";

const SPACING_STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const;
const WIDTHS: Record<(typeof SPACING_STEPS)[number], string> = {
  1: "w-1",
  2: "w-2",
  3: "w-3",
  4: "w-4",
  5: "w-5",
  6: "w-6",
  8: "w-8",
  10: "w-10",
  12: "w-12",
  16: "w-16",
};

function RadiusTile({ step }: { step: (typeof RADIUS_STEPS)[number] }) {
  const [ref, radius] = useResolvedStyle("border-top-left-radius");
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={ref}
        className={`${RADIUS_CLASSES[step]} size-16 border border-border bg-accent-soft`}
      />
      <div className="text-center font-mono text-xs leading-tight text-subtle">
        <div className="text-text">{RADIUS_CLASSES[step]}</div>
        <div>{radius}</div>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Spacing",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every padding, gap and control height is a multiple of one unit. */
export const Steps: Story = {
  render: () => (
    <Page>
      <Section
        title="Spacing"
        description="All padding, gaps and control heights are multiples of one unit. Inside Adire UI's components the unit is the theme's --density, so p-4 there is four units and h-10 is ten; change it and every component tightens or loosens together. Your own classes, outside them, keep Tailwind CSS's 0.25rem (4px), shown here."
      >
        <div className="flex flex-col gap-2">
          {SPACING_STEPS.map((step) => (
            <div key={step} className="flex items-center gap-4">
              <span className="w-8 font-mono text-xs text-subtle">{step}</span>
              <div className={`${WIDTHS[step]} h-4 rounded-xs bg-accent`} />
              <span className="font-mono text-xs text-muted">
                {step * 0.25}rem
              </span>
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Gaps"
        description="The space between items in a list or grid, as sizes from xs to 3xl. GAP_CLASSES is the class for CSS layouts; GAP_PX is the same number in pixels, for layouts measured in JavaScript such as a photo grid."
      >
        <div className="flex flex-col gap-3">
          {GAPS.map((gap) => (
            <div key={gap} className="flex items-center gap-4">
              <span className="w-12 font-mono text-xs text-subtle">{gap}</span>
              <div className={`flex ${GAP_CLASSES[gap]}`}>
                {[0, 1, 2].map((index) => (
                  <div key={index} className="size-6 rounded-xs bg-accent" />
                ))}
              </div>
              <span className="font-mono text-xs text-muted">
                {GAP_CLASSES[gap] || "—"} · {GAP_PX[gap]}px
              </span>
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Control heights"
        description="The height of fields and buttons at each size, so a Select and a Button at the same size line up in a row."
      >
        <div className="flex flex-wrap items-end gap-3">
          {SIZES.map((size) => (
            <div key={size} className="flex flex-col items-center gap-2">
              <div
                className={`${FIELD_HEIGHT_CLASSES[size]} w-16 rounded-md border border-border bg-surface`}
              />
              <span className="font-mono text-xs text-subtle">
                <span className="text-text">{size}</span>{" "}
                {FIELD_HEIGHT_CLASSES[size]}
              </span>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/** Corner rounding, squarest first; full is a shape rather than a step. */
export const Radius: Story = {
  render: () => (
    <Page>
      <Section
        title="Radius"
        description="Corner rounding. Each step is a multiple of the theme's --radius, so making the theme rounder moves them all. full is a special case: fully round ends, a pill on a wide box and a circle on a square one."
      >
        <div className="flex flex-wrap gap-6">
          {RADIUS_STEPS.map((step) => (
            <RadiusTile key={step} step={step} />
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/**
 * --density reaches only Adire UI's components (anything with data-slot), so the same
 * p-4 is twice as roomy inside one when the density is doubled, and unchanged outside.
 */
export const DensityStaysInsideComponents: Story = {
  render: () => (
    <div
      style={{ "--density": "0.5rem" } as CSSProperties}
      className="flex flex-col gap-4 p-6 text-text"
    >
      {/* The tint is each box's padding; the outlined box inside is its content. */}
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <div data-testid="app" className="rounded-md bg-accent-soft p-4">
          <div className="rounded-sm border border-dashed border-border-strong bg-surface-raised p-4 text-sm">
            Your app: p-4
          </div>
        </div>
        <div
          data-testid="component"
          data-slot="card"
          className="rounded-md bg-accent-soft p-4"
        >
          <div
            data-testid="inside"
            className="rounded-sm border border-dashed border-border-strong bg-surface-raised p-4 text-sm"
          >
            Inside an Adire UI component: p-4
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">
        <code className="font-mono">--density</code> only reaches Adire
        UI&apos;s components, so the same class gives twice the room inside one
        here.
      </p>
    </div>
  ),
};

/** The same padding class gives twice the room inside a component, and the app's own elements keep theirs. */
export const LayoutDensityOnlyReachesComponents: Story = {
  ...DensityStaysInsideComponents,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const padding = (id: string) =>
      Number.parseFloat(getComputedStyle(canvas.getByTestId(id)).paddingTop);
    await expect(padding("component")).toBeCloseTo(padding("app") * 2);
    await expect(padding("inside")).toBeCloseTo(padding("app") * 2);
  },
};
