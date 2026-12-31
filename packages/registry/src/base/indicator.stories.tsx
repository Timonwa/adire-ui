import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { IconButton } from "@/ui/base/icon-button";
import {
  INDICATOR_PLACEMENTS,
  INDICATOR_TONES,
  Indicator,
} from "@/ui/base/indicator";

function BellButton({ label = "Order updates" }: { label?: string }) {
  return (
    <IconButton label={label} variant="outline">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
    </IconButton>
  );
}

const meta = {
  title: "Base/Display/Indicator",
  component: Indicator,
  args: { label: "New order updates", children: <BellButton /> },
  argTypes: {
    children: { control: false, description: "The element the badge sits on" },
    count: {
      control: "number",
      description: "The number to show; without it, the badge is a dot",
    },
    max: {
      control: "number",
      description:
        "The largest number shown; above it, the badge shows `max` and a plus",
    },
    showZero: {
      control: "boolean",
      description: "Shows the badge when `count` is 0",
    },
    hidden: {
      control: "boolean",
      description: "Hides the badge while keeping the element",
    },
    placement: {
      control: "select",
      options: [...INDICATOR_PLACEMENTS],
      description: "The corner the badge sits on",
    },
    tone: {
      control: "select",
      options: [...INDICATOR_TONES],
      description: "The badge's color",
    },
    label: {
      control: "text",
      description: "Words screen readers read for the badge",
    },
  },
} satisfies Meta<typeof Indicator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A dot on a bell button, for new messages. */
export const Default: Story = {};

/** Each tone. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {INDICATOR_TONES.map((tone) => (
        <div
          key={tone}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{tone}</p>
          <Indicator {...args} tone={tone} count={3} label={undefined}>
            <BellButton label={`Order updates, ${tone}`} />
          </Indicator>
        </div>
      ))}
    </div>
  ),
};

/** Each corner. */
export const Placements: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {INDICATOR_PLACEMENTS.map((placement) => (
        <div
          key={placement}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{placement}</p>
          <Indicator
            {...args}
            placement={placement}
            count={3}
            label={undefined}
          >
            <BellButton label={`Order updates, ${placement}`} />
          </Indicator>
        </div>
      ))}
    </div>
  ),
};

/** A count in the badge, with a label that says it in words. */
export const WithCount: Story = {
  args: { count: 3, label: "3 new order updates" },
};

/** Above `max`, the count shows `max` and a plus. */
export const OverMax: Story = {
  args: { count: 140, label: "140 new order updates" },
};

/** `max` sets where the count stops, here at 9. */
export const CustomMax: Story = {
  args: { count: 12, max: 9, label: "12 new order updates" },
};

/** `showZero` keeps the badge at 0, which it hides otherwise. */
export const ShowingZero: Story = {
  args: { count: 0, showZero: true, label: "No new order updates" },
};

/** `className` on the component reaches the badge inside it, here for a gradient in the shape of a speech bubble. */
export const CustomClasses: Story = {
  args: {
    count: 3,
    className:
      "**:data-[slot=indicator-badge]:rounded-es-none **:data-[slot=indicator-badge]:bg-linear-to-r **:data-[slot=indicator-badge]:from-violet-700 **:data-[slot=indicator-badge]:to-fuchsia-700 **:data-[slot=indicator-badge]:text-white",
  },
};

/** The badge is hidden from screen readers, and `label` is read in its place. */
export const NamesReadTheLabelNotTheBadge: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithCount.args },
  play: async ({ canvasElement }) => {
    const badge = canvasElement.querySelector('[data-slot="indicator-badge"]')!;
    await expect(badge).toHaveAttribute("aria-hidden", "true");
    await expect(badge).toHaveTextContent("3");
    await expect(
      within(canvasElement).getByText("3 new order updates"),
    ).toHaveClass("sr-only");
  },
};

/** A count of 0 hides the badge and its label, unless `showZero` is set. */
export const StatesZeroHidesTheBadge: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <div style={{ display: "flex", gap: "1.5rem", padding: "1rem" }}>
      <Indicator count={0} label="No new order updates" data-testid="hidden">
        <BellButton label="Hidden" />
      </Indicator>
      <Indicator count={0} showZero data-testid="shown">
        <BellButton label="Shown" />
      </Indicator>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const hidden = canvasElement.querySelector('[data-testid="hidden"]')!;
    const shown = canvasElement.querySelector('[data-testid="shown"]')!;
    await expect(
      hidden.querySelector('[data-slot="indicator-badge"]'),
    ).toBeNull();
    await expect(
      within(canvasElement).queryByText("No new order updates"),
    ).toBeNull();
    await expect(
      shown.querySelector('[data-slot="indicator-badge"]'),
    ).toHaveTextContent("0");
  },
};

/** Above `max`, the badge reads "99+", not the full count. */
export const StatesCountStopsAtMax: Story = {
  tags: ["behavior", "!autodocs"],
  args: { count: 140 },
  play: async ({ canvasElement }) => {
    const badge = canvasElement.querySelector('[data-slot="indicator-badge"]');
    await expect(badge).toHaveTextContent(/^99\+$/);
  },
};

/** In right to left, `top-end` puts the badge on the top left corner. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const button = within(canvasElement).getByRole("button");
    const badge = canvasElement.querySelector('[data-slot="indicator-badge"]')!;
    const buttonBox = button.getBoundingClientRect();
    const badgeBox = badge.getBoundingClientRect();
    await expect(badgeBox.left + badgeBox.width / 2).toBeLessThan(
      buttonBox.left + 2,
    );
  },
};
