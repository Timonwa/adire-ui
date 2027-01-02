import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  BUTTON_JUSTIFY,
  BUTTON_LOADING_PLACEMENTS,
  Button,
  type ButtonVariant,
  getButtonClasses,
  INTERACTIVE_VARIANTS,
} from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* Plain inline SVGs rather than an icon dependency: the rule under test is how
   the button sizes and places a glyph, not which library drew it. */
const PlusIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const ChevronIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const DownloadIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />
  </svg>
);

/* Named, so code generated from the args reads <PlusIcon /> even after minifying. */
PlusIcon.displayName = "PlusIcon";
ChevronIcon.displayName = "ChevronIcon";
DownloadIcon.displayName = "DownloadIcon";

const meta = {
  title: "Base/Forms/Button",
  component: Button,
  args: {
    children: "Dye the cloth",
    onClick: fn(),
  },
  argTypes: {
    pressed: {
      control: "boolean",
      description:
        "Makes the button a toggle that stays pressed. The `link` variant ignores it",
    },
    variant: {
      control: "select",
      options: [...INTERACTIVE_VARIANTS],
      description:
        "How much the button stands out, from `solid` down to `link`",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family, such as `primary` or `danger`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The height, padding, text size, and icon size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners, from `none` to `full`",
    },
    loading: {
      control: "boolean",
      description:
        "Shows a spinner in place of the `start` icon and ignores clicks, while the button keeps focus. With `href`, the link still works",
    },
    disabled: {
      control: "boolean",
      description: "Dims the button and takes it out of the Tab order",
    },
    start: {
      control: "boolean",
      mapping: { true: <PlusIcon /> },
      description: "An icon before the label, sized to match `size`",
    },
    end: {
      control: "boolean",
      mapping: { true: <ChevronIcon /> },
      description: "An icon after the label, sized to match `size`",
    },
    fullWidth: {
      control: "boolean",
      description: "Stretches the button to the width of its container",
    },
    justify: {
      control: "inline-radio",
      options: [...BUTTON_JUSTIFY],
      description:
        "Where a full-width button puts its content: `between` pushes `start` and `end` to the edges",
    },
    loadingText: {
      control: "text",
      description: "The label while `loading`, in place of `children`",
    },
    loadingPlacement: {
      control: "inline-radio",
      options: [...BUTTON_LOADING_PLACEMENTS],
      description:
        "Where the spinner shows while `loading`: in place of the `start` icon, or centered over the hidden label",
    },
    spinner: {
      control: false,
      description: "Your own spinner in place of Adire UI's",
    },
    focusableWhenDisabled: {
      control: "boolean",
      description:
        "Keeps a disabled button in the Tab order with `aria-disabled`, so a tooltip can say why. Does nothing with `href`",
    },
    href: {
      control: false,
      description: "Renders an `<a>` to this address, styled as a button",
    },
    linkAs: {
      control: false,
      description:
        'Replaces the router link for this one button, such as `"a"` so the browser downloads a file',
    },
    children: { control: "text", description: "The label" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Long enough to see the spinner. */
const savePattern = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 1500));

/* Its own component, because useFormStatus reads the form it sits inside. */
function SavePatternButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending}>
      Save the pattern
    </Button>
  );
}

/** A solid button in your theme's main color. */
export const Default: Story = {};

/** Each look, loudest first. One solid button on a page leads. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <Button {...args} key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

/** Each tone. The color says what the action does. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {TONES.map((tone) => (
        <Button {...args} key={tone} tone={tone}>
          {tone}
        </Button>
      ))}
    </div>
  ),
};

/**
 * Height, padding, and text together. A button and a field at the same step line up in
 * one row, which is what makes forms sit straight.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Button {...args} key={size} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Button {...args} key={radius} radius={radius}>
          {radius}
        </Button>
      ))}
    </div>
  ),
};

/**
 * `start` and `end` take the icon, and `size` decides how big it is, as IconButton
 * does. Pass the icon without a width, or it won't match the label.
 */
export const WithIcons: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Button {...args} start={<PlusIcon />}>
        New event
      </Button>
      <Button {...args} variant="outline" tone="neutral" end={<ChevronIcon />}>
        Continue
      </Button>
    </div>
  ),
};

/** Stretches to the container's width, for a form's main action or a narrow column on a phone. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: "padded" },
};

/** Where a full-width button puts its content: `center`, `start`, `end`, or `between`, which pushes the icon to the far edge. */
export const Justify: Story = {
  args: { fullWidth: true, variant: "outline", end: <ChevronIcon /> },
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {BUTTON_JUSTIFY.map((justify) => (
        <Button {...args} key={justify} justify={justify}>
          {justify}
        </Button>
      ))}
    </div>
  ),
};

/**
 * With href it renders an anchor, which brings Enter, the context menu, and
 * open-in-new-tab with it.
 */
export const AsLink: Story = {
  args: { href: "https://example.com", children: "Visit site" },
};

/**
 * `linkAs="a"` swaps the router's link for a plain anchor on this one button, so the
 * browser downloads the file instead of the router treating it as a page.
 */
export const DownloadLink: Story = {
  args: {
    href: "/patterns.pdf",
    linkAs: "a",
    download: true,
    variant: "soft",
    start: <DownloadIcon />,
    children: "Download the patterns",
  },
};

/** Announced as busy and inert to clicks while it works, without dropping focus. */
export const Loading: Story = {
  args: { loading: true },
};

/** The label changes while the action runs, such as "Saving…" in place of "Save the pattern". */
export const LoadingText: Story = {
  args: {
    loading: true,
    children: "Save the pattern",
    loadingText: "Saving…",
  },
};

/** The spinner centered over the hidden label, so the button keeps its width and shows only the wait. */
export const CenteredSpinner: Story = {
  args: { loading: true, loadingPlacement: "center" },
};

/** Your own spinner in place of Adire UI's, such as one that matches your brand. */
export const WithYourOwnSpinner: Story = {
  args: {
    loading: true,
    spinner: (
      <span
        aria-hidden="true"
        className="size-[1em] animate-pulse rounded-full bg-current"
      />
    ),
  },
};

/* A link isn't a toggle, so it's the one variant with no pressed look. */
const PRESSED_VARIANTS = INTERACTIVE_VARIANTS.filter(
  (variant) => variant !== "link",
);

/** `pressed` makes a toggle, such as Bold in a toolbar. Each variant but `link` looks pushed in while it's on; press one to compare. */
export const Pressed: Story = {
  render: function Render({ size, radius, tone }) {
    const [on, setOn] = useState<ButtonVariant[]>([...PRESSED_VARIANTS]);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {PRESSED_VARIANTS.map((variant) => (
          <Button
            key={variant}
            size={size}
            radius={radius}
            tone={tone}
            variant={variant}
            pressed={on.includes(variant)}
            onClick={() =>
              setOn((current) =>
                current.includes(variant)
                  ? current.filter((each) => each !== variant)
                  : [...current, variant],
              )
            }
          >
            {variant}
          </Button>
        ))}
      </div>
    );
  },
};

/**
 * Unavailable and skipped by Tab, while staying in the accessibility tree so it is
 * still reported.
 */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * With `focusableWhenDisabled`, a disabled button stays in the Tab order with
 * `aria-disabled`, so a tooltip can explain it, and still ignores a press.
 */
export const FocusableWhileDisabled: Story = {
  args: { disabled: true, focusableWhenDisabled: true },
};

/**
 * A submit button that shows its form's action running: `useFormStatus` reports the
 * pending form, and `loading` turns it into the spinner, so a second click can't submit again.
 */
export const SubmitsAForm: Story = {
  parameters: {
    docs: {
      source: {
        code: `function SavePatternButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending}>
      Save the pattern
    </Button>
  );
}

<form action={savePattern}>
  <SavePatternButton />
</form>`,
      },
    },
  },
  render: () => (
    <form action={savePattern}>
      <SavePatternButton />
    </form>
  ),
};

/** Beside a text field it shares the field's corners, so a search box and its button read as one row. */
export const BesideAField: Story = {
  /* Unset, so the button takes its default corners rather than the meta's `md`. */
  args: { children: "Search", radius: undefined },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Input type="search" aria-label="Search the dye works" />
      <Button {...args} />
    </div>
  ),
};

/**
 * `getButtonClasses` dresses an element that can't be a Button, such as the label of a
 * file input, in the same variant, tone, size, and radius.
 */
export const ButtonClassesOnALabel: Story = {
  /* The rendered label would show the resolved class string; readers write the call. */
  parameters: {
    docs: {
      source: {
        code: `<label className={getButtonClasses({ variant: "soft" })}>
  Upload a pattern
  <input type="file" className="sr-only" />
</label>`,
      },
    },
  },
  render: () => (
    <label className={getButtonClasses({ variant: "soft" })}>
      Upload a pattern
      <input type="file" className="sr-only" />
    </label>
  ),
};

/**
 * `className` lands after Button's own classes and wins a clash, so `px-8` replaces the
 * size's padding instead of fighting it.
 */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full bg-linear-to-r from-violet-700 to-fuchsia-700 px-8 text-white",
    children: "Start dyeing",
  },
};

/**
 * A centered spinner keeps the button's width and its accessible name, and `loadingText`
 * replaces the label while the work runs. The spinner stands in for a start icon.
 */
export const NamesStayWhileLoading: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem" }}>
      <Button {...args}>Dye the cloth</Button>
      <Button {...args} loading loadingPlacement="center">
        Dye the cloth
      </Button>
      <Button {...args} loading loadingText="Dyeing…" start={<PlusIcon />}>
        Dye the cloth
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole("button");
    const [idle, centered, texted] = buttons;
    await expect(centered).toHaveAccessibleName("Dye the cloth");
    await expect(centered?.getBoundingClientRect().width).toBeCloseTo(
      idle?.getBoundingClientRect().width ?? 0,
      0,
    );
    await expect(texted).toHaveAccessibleName("Dyeing…");
    await expect(texted).not.toHaveTextContent("Dye the cloth");
    await expect(texted?.querySelectorAll("svg")).toHaveLength(1);
  },
};

/** Tab reaches the disabled button, which is marked `aria-disabled` and ignores a press. */
export const FocusReachesItWhileDisabled: Story = {
  ...FocusableWhileDisabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Dye the cloth" });
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** A toggle says whether it's on with `aria-pressed`. The `link` variant can't be a toggle, so it sets nothing. */
export const StatesPressedIsAnnounced: Story = {
  ...Pressed,
  tags: ["behavior", "!autodocs"],
  decorators: [
    (Toggles) => (
      <>
        <Toggles />
        <Button variant="link" pressed>
          link
        </Button>
      </>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "link" }),
    ).not.toHaveAttribute("aria-pressed");
    for (const variant of PRESSED_VARIANTS) {
      const button = canvas.getByRole("button", { name: variant });
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await userEvent.click(button);
      await expect(button).toHaveAttribute("aria-pressed", "false");
    }
  },
};

/** A loading button is marked busy and unavailable but isn't natively disabled, so it can keep focus. A press doesn't reach the app. */
export const StatesLoadingIgnoresAPress: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");
    /* Stays focusable and announced while loading — a disabled button would
		   drop focus to <body> and silence aria-busy — but activation is inert. */
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
