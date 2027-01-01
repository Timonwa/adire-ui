import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SWITCH_LABEL_PLACEMENTS,
  SWITCH_TONES,
  Switch,
} from "@/ui/base/switch";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Switch",
  component: Switch,
  args: {
    label: "New pattern alerts",
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label, which also names the switch. Leave it out and pass `aria-label` for a switch with no visible label.",
    },
    description: {
      control: "text",
      description:
        "A muted line under the label, read as the switch's description. Shows only with a visible `label`.",
    },
    tone: {
      control: "select",
      options: [...SWITCH_TONES],
      description: "The color the track fills with when the switch is on.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "Sets the track, thumb, label and description sizes together.",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...SWITCH_LABEL_PLACEMENTS],
      description: "The side of the switch the label sits on",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; marks the switch invalid",
    },
    readOnly: {
      control: "boolean",
      description:
        "Keeps the switch focusable and readable but stops the reader flipping it",
    },
    thumbIcon: {
      control: false,
      description: "An icon inside the thumb, such as a check when on",
    },
    disabled: {
      control: "boolean",
      description:
        "Stops the switch from changing and takes it out of the Tab order.",
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Relative luminance of a computed color, read back through a canvas so any color
   syntax the theme uses (oklch, color-mix) arrives as sRGB. */
function luminance(color: string) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(one: string, two: string) {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

/** A setting that takes effect at once. For a choice that's sent with a form, use a Checkbox. */
export const Default: Story = {};

/** Each tone a switch can take when it's on. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SWITCH_TONES.map((tone) => (
        <Switch {...args} key={tone} tone={tone} label={tone} defaultChecked />
      ))}
    </div>
  ),
};

/** Each size sets the switch and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <Switch {...args} key={size} size={size} label={size} defaultChecked />
      ))}
    </div>
  ),
};

/** A line that says what turning it on does. */
export const WithDescription: Story = {
  args: {
    label: "Weekly pattern list",
    description: "New patterns, every Monday morning.",
    defaultChecked: true,
  },
};

/** Label first, for a settings row. It sits against the switch unless the row is given `w-full`. */
export const LabelAtStart: Story = {
  args: {
    labelPlacement: "start",
    label: "Order updates",
    description: "Get a message when your cloth ships.",
  },
};

/** A check inside the thumb, drawn while the switch is on. */
export const WithThumbIcon: Story = {
  args: {
    defaultChecked: true,
    thumbIcon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
  },
};

/** A switch with no visible label, named through `aria-label`. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Dark mode" },
};

/**
 * Rare on a switch, since it takes effect at once. A consent switch inside a form is the
 * case that needs it.
 */
export const Required: Story = {
  args: {
    label: "Accept the stall rules",
    required: true,
    defaultChecked: false,
  },
};

/** An error under the label, for a setting that has to be on before the reader goes on. */
export const WithError: Story = {
  args: {
    label: "Share my dye works with buyers",
    error: "Turn this on to list your cloth at the market.",
  },
};

/** A setting the reader can see but not change, such as one their plan doesn't allow. */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultChecked: true },
};

/** Cannot be flipped, with the current setting still readable. */
export const Disabled: Story = {
  args: {
    disabled: true,
    defaultChecked: true,
    label: "Locked by the market owner",
  },
};

/** `className` on the component reaches the track inside it, here for a gradient while it's on. */
export const CustomClasses: Story = {
  args: {
    defaultChecked: true,
    className:
      "[&_:checked+span]:bg-linear-to-r [&_:checked+span]:from-violet-600 [&_:checked+span]:to-fuchsia-600",
  },
};

/** Without a visible label the description isn't shown, so the switch doesn't point at one. */
export const NamesLeaveOutAMissingDescription: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The error reaches the switch as its description and marks it invalid, without a live alert. */
export const NamesTheError: Story = {
  tags: ["behavior", "!autodocs"],
  args: WithError.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch");
    await expect(toggle).toHaveAttribute("aria-invalid", "true");
    await expect(toggle).toHaveAccessibleDescription(
      "Turn this on to list your cloth at the market.",
    );
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

/** A screen reader hears the line under the label as the switch's description. */
export const NamesReadTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Weekly pattern list" }),
    ).toHaveAccessibleDescription("New patterns, every Monday morning.");
  },
};

/** Without a visible label, a screen reader hears the switch's aria-label. */
export const NamesComeFromAriaLabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Dark mode" }),
    ).toBeVisible();
  },
};

/** Clicking the label turns the switch on and tells the app once. */
export const ActionsLabelTurnsItOn: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Real switch semantics — announced as a switch, toggled from the label. */
    const toggle = canvas.getByRole("switch", { name: "New pattern alerts" });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(canvas.getByText("New pattern alerts"));
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/** A label placed before the switch still turns it on when clicked. */
export const ActionsLabelAtStartTurnsItOn: Story = {
  ...LabelAtStart,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Order updates"));
    await expect(
      canvas.getByRole("switch", { name: "Order updates" }),
    ).toBeChecked();
  },
};

/** Space toggles: the switch is a checkbox underneath, so the platform handles it. */
export const KeyboardFlips: Story = {
  tags: ["behavior", "!autodocs"],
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
export const StatesOnAndOffReadApart: Story = {
  tags: ["behavior", "!autodocs"],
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
    /* The thumb's side carries the state, so it never rests on hue alone. Forced colors
       repaints every fill with system colors, so there the side is all that's checked. */
    const towardEnd = document.documentElement.dir === "rtl" ? -1 : 1;
    await expect((on.thumbLeft - off.thumbLeft) * towardEnd).toBeGreaterThan(8);
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(off.track.backgroundColor).toBe(token("--border-strong"));
    await expect(on.track.backgroundColor).toBe(token("--accent"));
    await expect(off.thumb.backgroundColor).toBe(token("--surface-raised"));
    await expect(on.thumb.backgroundColor).toBe(token("--surface-raised"));
  },
};

/**
 * On, the thumb holds 3:1 against every tone's fill (1.4.11), in each mode the pass
 * renders. Off is the thumb on the field, which `adire-ui theme check` measures.
 */
export const StatesThumbStandsOutFromEveryTone: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SWITCH_TONES.map((tone) => (
        <Switch key={tone} tone={tone} aria-label={tone} defaultChecked />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    /* Forced colors paints both with system colors; StatesOnAndOffReadApart covers it. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const low = within(canvasElement)
      .getAllByRole("switch")
      .map((control) => {
        const wrapper = control.parentElement!;
        const ratio = contrast(
          getComputedStyle(wrapper.querySelector('[data-slot="switch-track"]')!)
            .backgroundColor,
          getComputedStyle(wrapper.querySelector('[data-slot="switch-thumb"]')!)
            .backgroundColor,
        );
        return `${control.ariaLabel} ${ratio.toFixed(2)}:1`;
      })
      .filter((result) => Number.parseFloat(result.split(" ")[1]!) < 3);
    await expect(low).toEqual([]);
  },
};

/**
 * A read-only switch stays focusable and keeps its state when clicked, its label clicked or
 * Space pressed, reports no change, and screen readers hear it's read-only.
 */
export const StatesReadOnlyKeepsItsSetting: Story = {
  tags: ["behavior", "!autodocs"],
  args: { readOnly: true, defaultChecked: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch");
    await expect(toggle).toHaveAttribute("aria-readonly", "true");
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await userEvent.click(canvas.getByText(String(args.label)));
    await expect(toggle).toBeChecked();
    await userEvent.keyboard(" ");
    await expect(toggle).toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** The disabled prop disables the switch's own input. */
export const StatesDisabledTurnsTheSwitchOff: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("switch")).toBeDisabled();
  },
};

/** The switch itself is required, so the browser and a screen reader both know. */
export const FormsMarkTheSwitchRequired: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: /Accept the stall rules/ }),
    ).toBeRequired();
  },
};

/** A form reset leaves the choice alone when the app controls it, so the switch still shows what the app holds. */
export const FormsResetKeepsTheAppsValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [on, setOn] = useState(false);
    return (
      <form
        aria-label="Order"
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
      >
        <Switch
          {...args}
          name="alerts"
          checked={on}
          onChange={(event) => setOn(event.target.checked)}
        />
        <button type="reset">Start over</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByRole<HTMLFormElement>("form");
    const onReset = fn();
    form.addEventListener("reset", onReset);
    const choice = canvas.getByRole("switch", { name: "New pattern alerts" });
    await userEvent.click(choice);
    await userEvent.click(canvas.getByRole("button", { name: "Start over" }));
    await expect(onReset).toHaveBeenCalledOnce();
    await waitFor(() => expect(choice).toBeChecked());
    await expect(new FormData(form).get("alerts")).toBe("on");
  },
};

/**
 * A switch with no visible label is under 24px tall at the small sizes, so a label
 * around the track grows the hit area: a press just above or below it still flips it.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
  /* Padded, so every point around the track is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <Switch {...args} label={undefined} aria-label="Night market" size="xs" />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole("switch");
    const rect = control.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square and outside the drawn track. */
    for (const y of [centerY - 11.5, centerY + 11.5]) {
      const hit = document.elementFromPoint(centerX, y);
      await expect(hit).toBeInstanceOf(HTMLLabelElement);
      await expect((hit as HTMLLabelElement).control).toBe(control);
    }
    await userEvent.click(document.elementFromPoint(centerX, centerY + 11.5)!);
    await expect(control).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/** In right to left the thumb starts at the right edge and travels left when on. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const side = (name: string) => {
      const control = within(canvasElement).getByRole("switch", { name });
      const track = control.parentElement!.getBoundingClientRect();
      const thumb = control
        .parentElement!.querySelector('[data-slot="switch-thumb"]')!
        .getBoundingClientRect();
      const middle = (rect: DOMRect) => rect.left + rect.width / 2;
      return middle(thumb) > middle(track) ? "right" : "left";
    };
    await expect(side("Off")).toBe("right");
    await expect(side("On")).toBe("left");
  },
};
