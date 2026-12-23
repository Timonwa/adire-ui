import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Switch } from "@/ui/base/switch";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Switch",
  component: Switch,
  args: {
    label: "New palette alerts",
    tone: "primary",
    size: "md",
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "Visible label; omit + aria-label for bare switches",
    },
    description: { control: "text", description: "Muted helper line" },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Checked track color",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Track, thumb, and text size",
    },
    labelPlacement: {
      control: "select",
      options: ["start", "end"],
      description: "Label before or after the control",
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A setting that takes effect immediately, which is what makes it a switch rather than
 * a checkbox.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Real switch semantics — announced as a switch, toggled from the label. */
    const toggle = canvas.getByRole("switch", { name: "New palette alerts" });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(canvas.getByText("New palette alerts"));
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/**
 * A description says what turning it on will do, wired as a description rather than a
 * name.
 */
export const WithDescription: Story = {
  args: {
    label: "Weekly digest",
    description: "New palettes, every Monday morning.",
    defaultChecked: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Weekly digest" }),
    ).toHaveAccessibleDescription("New palettes, every Monday morning.");
  },
};

/** Label first — sits snug against the control by default. */
export const LabelStart: Story = {
  args: {
    labelPlacement: "start",
    label: "Two-factor authentication",
    description: "Ask for a code on every sign-in.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Two-factor authentication"));
    await expect(
      canvas.getByRole("switch", { name: "Two-factor authentication" }),
    ).toBeChecked();
  },
};

/**
 * Rare on a switch, since a switch takes effect immediately rather than being
 * submitted — but a consent toggle inside a form is the case that needs it.
 */
export const Required: Story = {
  args: {
    label: "Accept the data policy",
    required: true,
    defaultChecked: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: /Accept the data policy/ }),
    ).toBeRequired();
  },
};

/** Every tone (pre-checked to show the track color). */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TONES.map((tone) => (
        <Switch {...args} key={tone} tone={tone} label={tone} defaultChecked />
      ))}
    </div>
  ),
};

/** Track, thumb and label scale together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Switch
          {...args}
          key={size}
          size={size}
          label={`Size ${size}`}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/** Cannot be flipped, with the current setting still readable. */
export const Disabled: Story = {
  args: {
    disabled: true,
    defaultChecked: true,
    label: "Locked by the registry owner",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("switch")).toBeDisabled();
  },
};

/** Bare switch — named via aria-label. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Dark mode" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Dark mode" }),
    ).toBeVisible();
  },
};

/** description without label: the id must not dangle (nothing renders it). */
export const DescriptionWithAriaLabel: Story = {
  args: {
    label: undefined,
    description: "Ignored without a visible label.",
    "aria-label": "Standalone",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Standalone" });
    await expect(toggle).not.toHaveAttribute("aria-describedby");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Space toggles: the switch is a checkbox underneath, so the platform handles it. */
export const KeyboardToggles: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole("switch");
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(control).toBeChecked();
  },
};

/**
 * Off is a gray track and on is the tone's, and the thumb moves to the other side, so
 * the state reads at a glance in any theme, not only by comparing hues.
 */
export const OnAndOffReadApart: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const parts = (name: string) => {
      const control = within(canvasElement).getByRole("switch", { name });
      const wrapper = control.parentElement!;
      return {
        track: getComputedStyle(
          wrapper.querySelector('[data-slot="switch-track"]')!,
        ),
        thumb: getComputedStyle(
          wrapper.querySelector('[data-slot="switch-thumb"]')!,
        ),
        thumbLeft:
          wrapper
            .querySelector('[data-slot="switch-thumb"]')!
            .getBoundingClientRect().left -
          wrapper.getBoundingClientRect().left,
      };
    };
    /* Resolves a token to the color the browser computes, to compare like with like. */
    const token = (name: string) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = `var(${name})`;
      canvasElement.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    };
    const off = parts("Off");
    const on = parts("On");
    await expect(off.track.backgroundColor).toBe(token("--border-strong"));
    await expect(on.track.backgroundColor).toBe(token("--accent"));
    await expect(off.thumb.backgroundColor).toBe(token("--surface-raised"));
    await expect(on.thumb.backgroundColor).toBe(token("--surface-raised"));
    /* The thumb's side carries the state too, so it never rests on hue alone. */
    await expect(on.thumbLeft).toBeGreaterThan(off.thumbLeft + 8);
  },
};
