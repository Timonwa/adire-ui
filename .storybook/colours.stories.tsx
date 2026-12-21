import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page, Section, Swatch } from "./foundation-shared";

/* Literal utilities, not names built at render: Tailwind emits a theme variable only
   where a class uses it, so a swatch has to be the class a developer types. */
const RAMPS = {
  primary: [
    "bg-primary-50",
    "bg-primary-100",
    "bg-primary-200",
    "bg-primary-300",
    "bg-primary-400",
    "bg-primary-500",
    "bg-primary-600",
    "bg-primary-700",
    "bg-primary-800",
    "bg-primary-900",
    "bg-primary-950",
  ],
  secondary: [
    "bg-secondary-50",
    "bg-secondary-100",
    "bg-secondary-200",
    "bg-secondary-300",
    "bg-secondary-400",
    "bg-secondary-500",
    "bg-secondary-600",
    "bg-secondary-700",
    "bg-secondary-800",
    "bg-secondary-900",
    "bg-secondary-950",
  ],
  base: [
    "bg-base-50",
    "bg-base-100",
    "bg-base-200",
    "bg-base-300",
    "bg-base-400",
    "bg-base-500",
    "bg-base-600",
    "bg-base-700",
    "bg-base-800",
    "bg-base-900",
    "bg-base-950",
  ],
  success: [
    "bg-success-50",
    "bg-success-100",
    "bg-success-200",
    "bg-success-300",
    "bg-success-400",
    "bg-success-500",
    "bg-success-600",
    "bg-success-700",
    "bg-success-800",
    "bg-success-900",
    "bg-success-950",
  ],
  warning: [
    "bg-warning-50",
    "bg-warning-100",
    "bg-warning-200",
    "bg-warning-300",
    "bg-warning-400",
    "bg-warning-500",
    "bg-warning-600",
    "bg-warning-700",
    "bg-warning-800",
    "bg-warning-900",
    "bg-warning-950",
  ],
  danger: [
    "bg-danger-50",
    "bg-danger-100",
    "bg-danger-200",
    "bg-danger-300",
    "bg-danger-400",
    "bg-danger-500",
    "bg-danger-600",
    "bg-danger-700",
    "bg-danger-800",
    "bg-danger-900",
    "bg-danger-950",
  ],
  info: [
    "bg-info-50",
    "bg-info-100",
    "bg-info-200",
    "bg-info-300",
    "bg-info-400",
    "bg-info-500",
    "bg-info-600",
    "bg-info-700",
    "bg-info-800",
    "bg-info-900",
    "bg-info-950",
  ],
};

const TINTS = [
  "bg-tint-1",
  "bg-tint-2",
  "bg-tint-3",
  "bg-tint-4",
  "bg-tint-5",
  "bg-tint-6",
  "bg-tint-7",
  "bg-tint-8",
  "bg-tint-9",
  "bg-tint-10",
  "bg-tint-11",
];

const ROLE_GROUPS = [
  {
    title: "Surfaces",
    description:
      "Backgrounds. bg-bg is the page and every card; bg-bg-subtle is the softer area behind cards; surface-raised is for anything floating above the page, such as a dropdown; field is the see-through fill behind every text field, so it shows on any of them.",
    swatches: [
      "bg-bg",
      "bg-bg-subtle",
      "bg-bg-inset",
      "bg-surface",
      "bg-surface-raised",
      "bg-field",
      "bg-overlay",
    ],
  },
  {
    title: "Text",
    description:
      "Text colours. text is body copy; heading is stronger; muted and subtle are quieter. link is the primary colour and link-secondary the secondary colour, for the two kinds of link. nav-item is the one grey that tabs, breadcrumbs and menu items share.",
    swatches: [
      "bg-text",
      "bg-heading",
      "bg-muted",
      "bg-subtle",
      "bg-disabled",
      "bg-link",
      "bg-link-hover",
      "bg-link-secondary",
      "bg-link-secondary-hover",
      "bg-nav-item",
      "bg-nav-item-hover",
      "bg-nav-item-current",
    ],
  },
  {
    title: "Borders",
    description:
      "Lines and edges. border-focus is the ring drawn around whatever has keyboard focus.",
    swatches: ["bg-border", "bg-border-strong", "bg-border-focus"],
  },
  {
    title: "Over media",
    description:
      "Text placed on a photo, and the dark overlay (the scrim) that keeps it readable on any picture.",
    swatches: ["bg-on-media", "bg-media-scrim"],
  },
];

const TONES = [
  {
    tone: "primary",
    solid: "bg-accent",
    onSolid: "text-on-accent",
    strong: "bg-accent-strong",
    soft: "bg-accent-soft",
    softHover: "bg-accent-soft-hover",
  },
  {
    tone: "secondary",
    solid: "bg-secondary",
    onSolid: "text-on-secondary",
    strong: "bg-secondary-strong",
    soft: "bg-secondary-soft",
    softHover: "bg-secondary-soft-hover",
  },
  {
    tone: "neutral",
    solid: "bg-neutral-tone",
    onSolid: "text-on-neutral",
    strong: "bg-neutral-strong",
    soft: "bg-neutral-soft",
    softHover: "bg-neutral-soft-hover",
  },
  {
    tone: "success",
    solid: "bg-success",
    onSolid: "text-on-success",
    strong: "bg-success-strong",
    soft: "bg-success-soft",
    softHover: "bg-success-soft-hover",
  },
  {
    tone: "warning",
    solid: "bg-warning",
    onSolid: "text-on-warning",
    strong: "bg-warning-strong",
    soft: "bg-warning-soft",
    softHover: "bg-warning-soft-hover",
  },
  {
    tone: "danger",
    solid: "bg-danger",
    onSolid: "text-on-danger",
    strong: "bg-danger-strong",
    soft: "bg-danger-soft",
    softHover: "bg-danger-soft-hover",
  },
  {
    tone: "info",
    solid: "bg-info",
    onSolid: "text-on-info",
    strong: "bg-info-strong",
    soft: "bg-info-soft",
    softHover: "bg-info-soft-hover",
  },
];

const STATUSES = [
  {
    status: "success",
    className: "bg-success-bg border-success-border text-success-text",
  },
  {
    status: "warning",
    className: "bg-warning-bg border-warning-border text-warning-text",
  },
  {
    status: "danger",
    className: "bg-danger-bg border-danger-border text-danger-text",
  },
  {
    status: "info",
    className: "bg-info-bg border-info-border text-info-text",
  },
];

const meta = {
  title: "Foundations/Colours",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every brand and status colour in steps from lightest to darkest. */
export const Scales: Story = {
  render: () => (
    <Page>
      <Section
        title="Colour scales"
        description="Each colour comes in steps from lightest (50) to darkest. These are the raw values. Components never use a step directly: they use the roles and tones on the next pages, which point at these steps. Use a step yourself only for artwork and brand marks."
      >
        <div className="flex flex-col gap-6">
          {Object.entries(RAMPS).map(([ramp, utilities]) => (
            <div key={ramp} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium text-heading capitalize">
                {ramp}
              </h3>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-11">
                {utilities.map((utility) => (
                  <Swatch
                    key={utility}
                    utility={utility}
                    label={utility.split("-").at(-1)!}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-heading">Tints</h3>
            <p className="text-sm text-muted">
              Colours a user can pick to tag things, such as labels or calendar
              events. They stay the same in every theme.
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-11">
              {TINTS.map((utility) => (
                <Swatch
                  key={utility}
                  utility={utility}
                  label={utility.split("-").at(-1)!}
                />
              ))}
            </div>
          </div>
        </div>
      </Section>
    </Page>
  ),
};

/** Named colours for the page, text and borders, so a component says what a colour is for rather than which shade it is. */
export const Roles: Story = {
  render: () => (
    <Page>
      {ROLE_GROUPS.map((group) => (
        <Section
          key={group.title}
          title={group.title}
          description={group.description}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {group.swatches.map((utility) => (
              <Swatch
                key={utility}
                utility={utility}
                label={utility.replace(/^bg-/, "")}
              />
            ))}
          </div>
        </Section>
      ))}
    </Page>
  ),
};

/** The seven colour families a component can be given, each with the same four shades. */
export const Tones: Story = {
  render: () => (
    <Page>
      <Section
        title="Tones"
        description="A tone is a colour family a component can take: primary, secondary, neutral, success, warning, danger or info. Every tone has the same four shades — the solid, a stronger solid for hover, a soft tint, and a darker soft tint for hover — plus a text colour that reads on the solid. Because every tone has the same shape, a Button or a Badge works with any of them without extra code."
      >
        <div className="flex flex-col gap-4">
          {TONES.map((tone) => (
            <div key={tone.tone} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium text-heading capitalize">
                {tone.tone}
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Swatch utility={tone.solid}>
                  <span className={`${tone.onSolid} text-sm font-semibold`}>
                    {tone.onSolid}
                  </span>
                </Swatch>
                <Swatch utility={tone.strong} />
                <Swatch utility={tone.soft} />
                <Swatch utility={tone.softHover} />
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section
        title="Status colours"
        description="The three colours an Alert, a Toast or a form error use together: a pale background, a matching border, and text that reads on that background."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATUSES.map(({ status, className }) => (
            <div
              key={status}
              className={`${className} flex flex-col gap-1 rounded-md border p-4`}
            >
              <span className="text-sm font-semibold capitalize">{status}</span>
              <span className="font-mono text-xs">{className}</span>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
};
