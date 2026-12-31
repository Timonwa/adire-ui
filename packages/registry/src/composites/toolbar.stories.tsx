import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import {
  TOOLBAR_ORIENTATIONS,
  Toolbar,
  ToolbarSeparator,
} from "@/ui/composites/toolbar";
import { GAPS } from "@/lib/utils/scales";

function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d={d} />
    </svg>
  );
}

/* A formatting row: toggles, a separator, then actions. */
function Formatting() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        tone="neutral"
        size="sm"
        pressed={bold}
        onClick={() => setBold(!bold)}
      >
        Bold
      </Button>
      <Button
        variant="ghost"
        tone="neutral"
        size="sm"
        pressed={italic}
        onClick={() => setItalic(!italic)}
      >
        Italic
      </Button>
      <ToolbarSeparator />
      <IconButton label="Undo" size="sm">
        <Icon d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-1" />
      </IconButton>
      <IconButton label="Redo" size="sm" disabled>
        <Icon d="m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h1" />
      </IconButton>
      <Button variant="ghost" tone="neutral" size="sm">
        Save pattern
      </Button>
    </>
  );
}

const meta = {
  title: "Composites/Forms/Toolbar",
  component: Toolbar,
  args: {
    label: "Text formatting",
    children: <Formatting />,
    onKeyDown: fn(),
  },
  argTypes: {
    label: { control: "text", description: "The toolbar's accessible name" },
    orientation: {
      control: "inline-radio",
      options: [...TOOLBAR_ORIENTATIONS],
      description: "A row or a column, and which arrow keys move focus",
    },
    gap: {
      control: "select",
      options: [...GAPS],
      description: "The space between the controls",
    },
    children: { control: false, description: "The controls" },
    onKeyDown: { control: false, description: "The native key event" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Controls in one row, with a line between the groups. The whole row is one stop for the
 * Tab key.
 */
export const Default: Story = {};

/** The space between controls. */
export const Gaps: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {GAPS.map((gap) => (
        <div key={gap} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{gap}</p>
          <Toolbar {...args} gap={gap} label={`Text formatting, ${gap}`} />
        </div>
      ))}
    </div>
  ),
};

/** Controls in a column. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** `className` styles the toolbar, here with a rounded tray. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit rounded-full bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 px-4 py-2",
  },
};

/** A separator reports the direction across the toolbar: vertical in a row. */
export const NamesTheSeparatorsDirection: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const separator = within(canvasElement).getByRole("separator");
    await expect(separator).toHaveAttribute("aria-orientation", "vertical");
  },
};

/** One Tab stop: the arrows move between the controls, skipping a disabled one, and wrap. */
export const KeyboardMovesBetweenTheControls: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    /* The button after the toolbar re-renders it, to prove the stop survives a render. */
    const [renders, setRenders] = useState(0);
    return (
      <div style={{ display: "flex", gap: "1rem" }}>
        <Toolbar {...args} data-renders={renders} />
        <Button onClick={() => setRenders(renders + 1)}>After</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toolbar = canvas.getByRole("toolbar", { name: "Text formatting" });
    await expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    /* Before any focus, only the first control is a Tab stop. */
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    await expect(
      canvas.getByRole("button", { name: "Italic" }),
    ).toHaveAttribute("tabindex", "-1");
    const next =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    const prev =
      document.documentElement.dir === "rtl" ? "{ArrowRight}" : "{ArrowLeft}";
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus();
    /* Redo is disabled, so the arrow goes on to Save. */
    await userEvent.keyboard(next);
    await expect(
      canvas.getByRole("button", { name: "Save pattern" }),
    ).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard(prev);
    await expect(
      canvas.getByRole("button", { name: "Save pattern" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(toolbar).toHaveAttribute("data-renders", "1");
    /* Back into the toolbar lands on the control used last, even after it re-rendered. */
    await userEvent.tab({ shift: true });
    await expect(
      canvas.getByRole("button", { name: "Save pattern" }),
    ).toHaveFocus();
  },
};

/** Home and End jump to the ends, and a toggle inside still presses with Space. */
export const KeyboardReachesTheEndsAndPresses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    await expect(
      canvas.getByRole("button", { name: "Save pattern" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}");
    const bold = canvas.getByRole("button", { name: "Bold" });
    await expect(bold).toHaveFocus();
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard(" ");
    await expect(bold).toHaveAttribute("aria-pressed", "false");
  },
};

/** A text field inside keeps its own arrow keys, so the caret moves and focus stays. */
export const KeyboardTextFieldKeepsItsArrows: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    children: (
      <>
        <Button variant="ghost" tone="neutral" size="sm">
          Bold
        </Button>
        <input
          aria-label="Font size"
          defaultValue="14"
          style={{ width: "4rem" }}
        />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole<HTMLInputElement>("textbox", {
      name: "Font size",
    });
    field.focus();
    field.setSelectionRange(2, 2);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(field).toHaveFocus();
    await expect(field.selectionStart).toBe(1);
  },
};

/** In right to left the first control sits rightmost, and the left arrow moves to the next. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bold = canvas.getByRole("button", { name: "Bold" });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await expect(bold.getBoundingClientRect().left).toBeGreaterThan(
      italic.getBoundingClientRect().left,
    );
    bold.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(italic).toHaveFocus();
  },
};
