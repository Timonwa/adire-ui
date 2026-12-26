import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page, Section, useResolvedStyle } from "./foundation-shared";

const TYPE_STEPS = [
  "text-2xs",
  "text-xs",
  "text-sm",
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
] as const;

const WEIGHTS = [
  ["font-normal", "400"],
  ["font-medium", "500"],
  ["font-semibold", "600"],
  ["font-bold", "700"],
] as const;

const FONTS = [
  ["font-sans", "Body: fields, tables, prose"],
  ["font-display", "Headings, and any word the brand wants heard"],
  ["font-mono", "Codes, ids, amounts that must line up"],
] as const;

const SAMPLE = "Indigo Wax, twelve swatches by Ada Lovelace";

function TypeStep({ step }: { step: (typeof TYPE_STEPS)[number] }) {
  const [ref, size] = useResolvedStyle<HTMLParagraphElement>("font-size");
  return (
    <div className="grid grid-cols-[6rem_1fr] items-baseline gap-4 border-b border-border py-3">
      <div className="flex flex-col font-mono text-xs text-subtle">
        <span className="text-text">{step}</span>
        <span>{size}</span>
      </div>
      <p ref={ref} className={`${step} truncate text-heading`}>
        {SAMPLE}
      </p>
    </div>
  );
}

const meta = {
  title: "Foundations/Typography",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The unstyled headings — what markdown and any CMS content renders as. */
export const Headings: Story = {
  render: () => (
    <Page>
      <Section
        title="Headings"
        description="What h1 to h6 look like with no classes at all, which is how markdown or CMS content renders. The sizes grow smoothly from phone to desktop, with no breakpoints to manage."
      >
        <div className="flex flex-col gap-4">
          <h1>Heading one, the page title</h1>
          <h2>Heading two, a section</h2>
          <h3>Heading three, a sub-section</h3>
          <h4>Heading four, a card or a group</h4>
          <h5>Heading five, a small label</h5>
          <h6>Heading six, the smallest</h6>
          <p>
            A paragraph under them, at the body size and the prose leading.
            Inline <code>code</code> reads as a chip; <strong>strong</strong> is
            semibold; <small>small is the muted sm step.</small>
          </p>
        </div>
      </Section>
    </Page>
  ),
};

/** The text sizes, each step a fixed ratio above the one below. */
export const TypeScale: Story = {
  render: () => (
    <Page>
      <Section
        title="Type scale"
        description="The text sizes. text-base is body copy. Each step up is the one below multiplied by the theme's ratio, with slightly tighter line height. text-2xs is the smallest size the theme allows."
      >
        <div className="flex flex-col">
          {TYPE_STEPS.map((step) => (
            <TypeStep key={step} step={step} />
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/** The three families and the four weights the library styles against. */
export const FontsAndWeights: Story = {
  render: () => (
    <Page>
      <Section
        title="Families"
        description="The three font families and where each is used."
      >
        <div className="flex flex-col gap-4">
          {FONTS.map(([family, use]) => (
            <div
              key={family}
              className="grid grid-cols-[8rem_1fr] items-baseline gap-4 border-b border-border py-3"
            >
              <div className="flex flex-col font-mono text-xs text-subtle">
                <span className="text-text">{family}</span>
              </div>
              <div className="flex flex-col gap-1">
                <p className={`${family} text-xl text-heading`}>{SAMPLE}</p>
                <p className="text-sm text-muted">{use}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Weights"
        description="The four font weights the library uses. Tailwind CSS's other weights still exist, but nothing here is designed with them."
      >
        <div className="flex flex-col gap-2">
          {WEIGHTS.map(([weight, value]) => (
            <div
              key={weight}
              className="grid grid-cols-[8rem_1fr] items-baseline gap-4"
            >
              <span className="font-mono text-xs text-subtle">
                <span className="text-text">{weight}</span> {value}
              </span>
              <p className={`${weight} text-lg text-heading`}>{SAMPLE}</p>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
};
