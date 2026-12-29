import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { TAG_VARIANTS, Tag } from "@/ui/base/tag";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Display/Tag",
  component: Tag,
  args: {
    children: "indigo",
    variant: "soft",
    tone: "neutral",
    size: "md",
    radius: "lg",
  },
  argTypes: {
    end: {
      control: false,
      description: "An icon after the text, before the remove button",
    },
    href: {
      control: "text",
      description: "Makes the tag's text a link to this address",
    },
    linkAs: {
      control: false,
      description:
        'Replaces the router link for a tag with `href`, such as `"a"`',
    },
    disabled: {
      control: "boolean",
      description: "Dims the tag and disables its link and remove button",
    },
    variant: {
      control: "select",
      options: [...TAG_VARIANTS],
      description:
        "How the tag is painted: a solid fill, a tint with a border, a tint or an outline",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The color family. Use a status tone only when the tag marks that status.",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Sets the height, padding and text size together.",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Sets the corners.",
    },
    onRemove: {
      description:
        "Renders a remove button that calls this. Removing the tag is your code's job.",
    },
    removeLabel: {
      control: "text",
      description:
        "The first word of the remove button's accessible name, which ends with the tag's text.",
    },
    textValue: {
      control: "text",
      description:
        "The tag's text as plain words, for the remove button's name, when `children` isn't a plain string",
    },
    children: {
      control: "text",
      description:
        "The tag's text. Text that doesn't fit is cut off with an ellipsis.",
    },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A label for a thing the reader chose, such as a topic, a person or a saved filter. */
export const Default: Story = {};

/** Every variant in every tone. */
export const VariantsAndTones: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {TAG_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
        >
          {TONES.map((tone) => (
            <Tag {...args} key={tone} variant={variant} tone={tone}>
              {tone}
            </Tag>
          ))}
        </div>
      ))}
    </div>
  ),
};

/**
 * Height and text together. Tags usually sit in a row, so match the row rather than
 * the page.
 */
export const Sizes: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: "0.5rem",
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      {SIZES.map((size) => (
        <Tag {...args} key={size} size={size}>
          {size}
        </Tag>
      ))}
    </div>
  ),
};

/** Rounding; the theme moves every step except `full`, which is always a stadium. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Tag {...args} key={radius} radius={radius}>
          {radius}
        </Tag>
      ))}
    </div>
  ),
};

/** Removable: the remove button's name ends with the tag's text. */
export const Removable: Story = {
  args: { onRemove: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove indigo" }),
    );
    await expect(args.onRemove).toHaveBeenCalledOnce();
  },
};

/** Leading icon or avatar. */
export const WithStartContent: Story = {
  args: {
    children: "Ada Lovelace",
    tone: "neutral",
    start: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.14 0-7.5 2.52-7.5 5.625 0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125 0-3.105-3.36-5.625-7.5-5.625Z" />
      </svg>
    ),
  },
};

/** Long text truncates instead of breaking the layout. */
export const Truncated: Story = {
  args: {
    children: "a very long tag value that will not fit in its container",
  },
  render: (args) => (
    <div style={{ width: "12rem" }}>
      <Tag {...args} />
    </div>
  ),
};

function FilterListDemo() {
  const [tags, setTags] = useState(["indigo", "resist", "starch"]);
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {tags.map((tag) => (
        <Tag
          key={tag}
          onRemove={() => setTags((all) => all.filter((t) => t !== tag))}
        >
          {tag}
        </Tag>
      ))}
      {tags.length === 0 && (
        <span style={{ color: "var(--color-muted)" }}>No filters</span>
      )}
    </div>
  );
}

/** The real use: applied filters, each removable. */
export const RemovingOneFromASet: Story = {
  render: () => <FilterListDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove resist" }),
    );
    await expect(canvas.queryByText("resist")).not.toBeInTheDocument();
    await expect(canvas.getByText("indigo")).toBeVisible();
  },
};

/** A keyword whose text links to its page. */
export const AsLink: Story = {
  args: { href: "/patterns/indigo" },
};

/** A tag that can't be changed for now: its remove button is disabled, and its text stays readable. */
export const Disabled: Story = {
  args: { disabled: true, onRemove: fn() },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The remove control is its own button, so a tag is dismissible without a mouse. */
export const KeyboardRemoves: Story = {
  args: { onRemove: fn(), children: "Design" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const remove = canvas.getByRole("button");
    await expect(remove).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onRemove).toHaveBeenCalled();
  },
};

/**
 * Removing a tag takes its button with it, so focus moves on to the next tag's remove
 * button rather than falling to the page, and a keyboard user can clear a row in turn.
 */
export const RemovingKeepsFocusNearby: Story = {
  render: () => <FilterListDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Remove resist" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText("resist")).toBeNull();
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Remove starch" }),
      ).toHaveFocus(),
    );
  },
};

/**
 * The remove glyph is small, so its hit area is held at 24px at any density: a press
 * just above or below the drawn button still removes the tag.
 */
export const RemoveHitAreaIsAtLeast24Pixels: Story = {
  args: { onRemove: fn(), size: "xs" },
  /* Padded, so every point around the button is on screen for elementFromPoint. */
  render: (args) => (
    <div style={{ padding: "1.5rem" }}>
      <Tag {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const remove = within(canvasElement).getByRole("button", {
      name: "Remove indigo",
    });
    const rect = remove.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    /* 11.5px from the center is inside a 24px square and outside the drawn button. */
    for (const y of [centerY - 11.5, centerY + 11.5]) {
      await expect(document.elementFromPoint(centerX, y)).toBe(remove);
    }
    await userEvent.click(document.elementFromPoint(centerX, centerY + 11.5)!);
    await expect(args.onRemove).toHaveBeenCalledOnce();
  },
};

/** Backspace or Delete on the remove button removes the tag, as they delete a chosen item in a text field. */
export const BackspaceRemoves: Story = {
  args: { onRemove: fn() },
  play: async ({ args, canvasElement }) => {
    const remove = within(canvasElement).getByRole("button", {
      name: "Remove indigo",
    });
    remove.focus();
    await userEvent.keyboard("{Backspace}");
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Delete}");
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
    await userEvent.keyboard("a");
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
};

/** A disabled tag's remove button is disabled and its text is plain, not a link. */
export const DisabledTagDoesNothing: Story = {
  args: { disabled: true, href: "/patterns/indigo", onRemove: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Remove indigo" }),
    ).toBeDisabled();
    await expect(canvas.queryByRole("link", { name: "indigo" })).toBeNull();
    await expect(args.onRemove).not.toHaveBeenCalled();
  },
};

/** In right to left the remove button sits at the left end of the tag, after the words. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { onRemove: fn() },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const words = canvas.getByText("indigo").getBoundingClientRect();
    const remove = canvas
      .getByRole("button", { name: "Remove indigo" })
      .getBoundingClientRect();
    await expect(remove.right).toBeLessThanOrEqual(words.left);
  },
};
