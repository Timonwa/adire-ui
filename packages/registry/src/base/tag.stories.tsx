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
  },
  argTypes: {
    end: {
      control: false,
      description:
        "An icon after the text, before the remove button, hidden from screen readers",
    },
    href: {
      control: "text",
      description:
        "Makes the tag's text a link to this address, such as the page for a keyword",
    },
    linkAs: {
      control: false,
      description:
        "The component this tag's link renders in place of your router's, such as `\"a\"`",
    },
    disabled: {
      control: "boolean",
      description:
        "Disables the remove button and shows the text without its link",
    },
    variant: {
      control: "select",
      options: [...TAG_VARIANTS],
      description:
        "How the tag is painted: `solid` fills it, `surface` tints it with a border, `soft` tints it, and `outline` draws only its border",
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
      description: "Sets the height, padding, and text size together.",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Sets the corners. `full` makes the tag a pill.",
    },
    onRemove: {
      description:
        "Adds a remove button that calls this. Take the tag out of your own list here, because Tag doesn't remove itself.",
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

/** A label for a thing the reader chose, such as a topic, a person, or a saved filter. */
export const Default: Story = {};

/** Each look in one tone, from the loudest to an outline. */
export const Variants: Story = {
  args: { tone: "primary" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {TAG_VARIANTS.map((variant) => (
        <Tag {...args} key={variant} variant={variant}>
          {variant}
        </Tag>
      ))}
    </div>
  ),
};

/** Each tone. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {TONES.map((tone) => (
        <Tag {...args} key={tone} tone={tone}>
          {tone}
        </Tag>
      ))}
    </div>
  ),
};

/** Each size sets the height and the text together. Pick it by the row the tag sits in. */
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

/** The corners, from square to round. */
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

/** An icon or a small photo before the words. */
export const WithStartContent: Story = {
  args: {
    children: "Adeola Lawal",
    tone: "neutral",
    start: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2.25c-4.14 0-7.5 2.52-7.5 5.625 0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125 0-3.105-3.36-5.625-7.5-5.625Z" />
      </svg>
    ),
  },
};

/** An icon after the words. */
export const WithEndContent: Story = {
  args: {
    children: "Hand dyed",
    end: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
  },
};

/** A keyword whose text links to its page. */
export const AsLink: Story = {
  args: { href: "/patterns/indigo" },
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

/** A button that takes the tag away. Its name ends with the tag's words. */
export const Removable: Story = {
  render: function Render(args) {
    const [isShown, setIsShown] = useState(true);
    return (
      <>{isShown && <Tag {...args} onRemove={() => setIsShown(false)} />}</>
    );
  },
};

/** A tag the reader can't remove: its remove button is disabled, and its text stays readable. */
export const Disabled: Story = {
  args: { disabled: true, onRemove: fn() },
};

/** Filters the reader chose, each of which they can remove. */
export const RemovingOneFromASet: Story = {
  render: () => <FilterListDemo />,
};

/** `className` styles the tag, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className: "bg-linear-to-r from-violet-700 to-fuchsia-700 text-white",
  },
};

/** Backspace or Delete on the remove button removes the tag, as they delete a chosen item in a text field. */
export const KeyboardBackspaceRemoves: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * Removing a tag takes its button with it, so focus moves on to the next tag's remove
 * button rather than falling to the page, and a keyboard user can clear a row in turn.
 */
export const FocusMovesToTheNextTag: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A disabled tag's remove button is disabled and its text is plain, not a link. */
export const StatesDisabledDoesNothing: Story = {
  tags: ["behavior", "!autodocs"],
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

/**
 * The remove glyph is small, so its hit area is held at 24px at any density: a press
 * just above or below the drawn button still removes the tag.
 */
export const LayoutHitAreaIsAtLeast24Pixels: Story = {
  tags: ["behavior", "!autodocs"],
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
