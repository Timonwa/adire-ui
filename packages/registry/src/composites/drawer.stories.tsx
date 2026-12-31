import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { DescriptionList } from "@/ui/base/description-list";
import { Input } from "@/ui/base/input";
import { Tabs } from "@/ui/composites/tabs";
import {
  DRAWER_DEPTHS,
  DRAWER_RADII,
  Drawer,
  type DrawerEdge,
  type DrawerDepth,
  DRAWER_EDGES,
} from "@/ui/composites/drawer";
import { SIZES, type Size } from "@/lib/utils/scales";

/* The commonest drawer holds information, not inputs — a record opened beside the list
   it came from. Long enough that the body's height and its scrolling are visible; with two
   rows a drawer from the top looks like a bar. */
function Details() {
  return (
    <DescriptionList
      orientation="horizontal"
      className="gap-y-2 text-sm"
      items={[
        { term: "Author", description: "Adeola Lawal" },
        { term: "Installs", description: "24,000" },
        { term: "Swatches", description: "12" },
        { term: "Published", description: "4 March 2026" },
        { term: "Lowest contrast", description: "4.8:1" },
        { term: "Registry path", description: "@adire-ui/indigo-wax" },
      ]}
    />
  );
}

/* A form is what gives a footer something to do, so only the stories about the footer use
   one. */
function Fields() {
  return (
    <div className="flex flex-col gap-3">
      <Input label="Author" placeholder="Adeola Lawal" />
      <Input label="Minimum installs" placeholder="1,000" />
      <Input label="Published after" placeholder="2026-01-01" />
      <Input label="Swatches" placeholder="12" />
      <Input label="Contrast at least" placeholder="4.5" />
      <Input label="Registry path" placeholder="@adire-ui/indigo-wax" />
    </div>
  );
}

/* The two stories below are about the footer — one because it holds the only way out, the
   other because its buttons are what `busy` blocks — so each brings its own. */
function WithFooter({
  args,
  applyingMs,
  ...rest
}: {
  args: React.ComponentProps<typeof Drawer>;
  applyingMs?: number;
} & Partial<React.ComponentProps<typeof Drawer>>) {
  const [open, setOpen] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  return (
    <>
      <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
        Details
      </Button>
      <Drawer
        {...args}
        {...rest}
        open={open || Boolean(rest.open)}
        busy={args.busy || isApplying}
        title="Edit Indigo Wax"
        onOpenChange={setOpen}
        footer={
          <>
            <Button
              variant="outline"
              tone="neutral"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (applyingMs === undefined) {
                  setOpen(false);
                  return;
                }
                setIsApplying(true);
                setTimeout(() => setIsApplying(false), applyingMs);
              }}
            >
              Apply
            </Button>
          </>
        }
      >
        <Fields />
      </Drawer>
    </>
  );
}

/* A component of its own: Storybook prints a story's code from what it renders, and never
   finishes printing elements held in a list such as `items`, which freezes the Docs page. */
function RecordSections() {
  return (
    <Tabs
      label="Record sections"
      listClassName="sticky top-0 z-10 bg-surface-raised"
      items={["Overview", "Activity", "Settings"].map((name) => ({
        value: name.toLowerCase(),
        label: name,
        content: (
          <div className="flex flex-col gap-4 p-4">
            {Array.from({ length: 30 }, (_, index) => (
              <p key={index}>
                {name} line {index + 1}.
              </p>
            ))}
          </div>
        ),
      }))}
    />
  );
}

/* A press on the backdrop as a person makes it: once the drawer has finished sliding in
   (fully on screen, and not moved between two frames), on the side away from its edge. */
async function clickBackdrop(panel: HTMLElement) {
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  await waitFor(
    async () => {
      const before = panel.getBoundingClientRect();
      await frame();
      await frame();
      const box = panel.getBoundingClientRect();
      expect([box.left, box.top]).toEqual([before.left, before.top]);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(window.innerWidth);
      expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    },
    { timeout: 3000 },
  );
  const box = panel.getBoundingClientRect();
  const edge = panel.dataset.edge;
  /* start and end are logical: start is the left in left to right, the right in right to left. */
  const isOnLeft = (edge === "start") !== panel.matches(":dir(rtl)");
  const coords =
    edge === "top"
      ? { clientX: window.innerWidth / 2, clientY: window.innerHeight - 4 }
      : edge === "bottom"
        ? { clientX: window.innerWidth / 2, clientY: 4 }
        : {
            clientX: isOnLeft ? window.innerWidth - 4 : 4,
            clientY: box.top + box.height / 2,
          };
  await userEvent.pointer({ keys: "[MouseLeft]", target: panel, coords });
}

const meta = {
  title: "Composites/Overlay/Drawer",
  component: Drawer,
  args: {
    title: "Indigo Wax",
    open: false,
    onOpenChange: fn(),
    children: null,
  },
  argTypes: {
    open: {
      control: false,
      description: "Whether the drawer is open, set from your own state",
    },
    onOpenChange: {
      control: false,
      description:
        "Called when the reader closes the drawer with the close button, a backdrop click or Escape",
    },
    children: {
      control: false,
      description: "The drawer's content, in the body that scrolls",
    },
    footer: {
      control: false,
      description: "A row pinned below the body, for the drawer's actions",
    },
    padded: {
      control: "boolean",
      description:
        "False drops the body's padding, for content pinned to the top",
    },
    title: {
      control: "text",
      description: "The heading, which also names the drawer",
    },
    description: {
      control: "text",
      description: "A line under the title, read after it",
    },
    edge: {
      control: "inline-radio",
      options: ["start", "end", "top", "bottom"],
      description:
        "The side it comes in from; start and end follow the reading direction",
    },
    depth: {
      control: "select",
      options: [...DRAWER_DEPTHS],
      description:
        "How far it comes in: a width from the sides, a height from the top or bottom",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The padding, title and close button together, but not the drawer's width",
    },
    dismissible: {
      control: "boolean",
      description:
        "False removes the close button and the backdrop click, and Escape does nothing",
    },
    busy: {
      control: "boolean",
      description:
        "Stops every way of closing it, and dims and blocks the body and footer",
    },
    busyLabel: {
      control: "text",
      description: "Announced while busy",
    },
    hideClose: {
      control: "boolean",
      description:
        "Removes the close button; the backdrop click and Escape still close",
    },
    closeOnBackdrop: {
      control: "boolean",
      description: "False stops a click on the backdrop closing the drawer",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name",
    },
    radius: {
      control: "select",
      options: [...DRAWER_RADII],
      description: "The corners that face the page",
    },
    headingLevel: {
      control: "select",
      options: [1, 2, 3, 4, 5, 6],
      description:
        "The level of the title's heading. Match it to your page outline",
    },
    initialFocus: {
      control: false,
      description: "A ref to the control to focus when the panel opens",
    },
    finalFocus: {
      control: false,
      description: "A ref to the control to focus when the panel closes",
    },
    className: {
      control: "text",
      description: "Classes for the `<dialog>` element",
    },
    ref: { control: false, description: "A ref to the `<dialog>` element" },
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Details</Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
          <Details />
        </Drawer>
      </>
    );
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A panel from the side, with a heading, a body that scrolls and a close button. */
export const Default: Story = {};

/**
 * Each size sets the padding, the heading and the close button together. `depth` sets
 * how far the drawer comes in.
 */
export const Sizes: Story = {
  render: function Render(args) {
    const [openSize, setOpenSize] = useState<Size | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {SIZES.map((size) => (
          <Button
            key={size}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenSize(size)}
          >
            {size}
          </Button>
        ))}
        {openSize && (
          <Drawer
            {...args}
            open
            size={openSize}
            title={`Indigo Wax (${openSize})`}
            onOpenChange={() => setOpenSize(null)}
          >
            <Details />
          </Drawer>
        )}
      </div>
    );
  },
};

/** The corners away from the screen's edge, from square to round. */
export const Radii: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState<(typeof DRAWER_RADII)[number] | null>(
      null,
    );
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {DRAWER_RADII.map((radius) => (
          <Button
            key={radius}
            variant="outline"
            tone="neutral"
            onClick={() => setOpen(radius)}
          >
            {radius}
          </Button>
        ))}
        {open && (
          <Drawer
            {...args}
            open
            radius={open}
            title={`Indigo Wax (${open})`}
            onOpenChange={() => setOpen(null)}
          >
            <Details />
          </Drawer>
        )}
      </div>
    );
  },
};

/** Each edge it can come from. `start` and `end` swap sides in right to left. */
export const Edges: Story = {
  render: function Render(args) {
    const [openEdge, setOpenEdge] = useState<DrawerEdge | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {DRAWER_EDGES.map((edge) => (
          <Button
            key={edge}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenEdge(edge)}
          >
            {edge}
          </Button>
        ))}
        {openEdge && (
          <Drawer
            {...args}
            open
            edge={openEdge}
            title={`Indigo Wax (${openEdge})`}
            onOpenChange={() => setOpenEdge(null)}
          >
            <Details />
          </Drawer>
        )}
      </div>
    );
  },
};

/** How far it comes in: a width from the sides, and a height from the top or bottom. */
export const Depths: Story = {
  render: function Render(args) {
    const [openDepth, setOpenDepth] = useState<DrawerDepth | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {DRAWER_DEPTHS.map((step) => (
          <Button
            key={step}
            variant="outline"
            tone="neutral"
            onClick={() => setOpenDepth(step)}
          >
            {step}
          </Button>
        ))}
        {openDepth && (
          <Drawer
            {...args}
            open
            depth={openDepth}
            title={`Indigo Wax (${openDepth})`}
            onOpenChange={() => setOpenDepth(null)}
          >
            <Details />
          </Drawer>
        )}
      </div>
    );
  },
};

/** A line under the title. */
export const WithDescription: Story = {
  args: { description: "Twelve swatches, published in March." },
};

/** Buttons under the body, which stay in place however long the form is. */
export const WithAForm: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
          Details
        </Button>
        <Drawer
          {...args}
          open={open}
          title="Edit Indigo Wax"
          description="Changes publish when you apply them."
          onOpenChange={setOpen}
          footer={
            <>
              <Button
                variant="outline"
                tone="neutral"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={() => setOpen(false)}>Apply</Button>
            </>
          }
        >
          <Fields />
        </Drawer>
      </>
    );
  },
};

/** `padded={false}`, for content that has to meet the header, such as a row of tabs. */
export const WithoutPadding: Story = {
  args: { padded: false },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
          Details
        </Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
          <RecordSections />
        </Drawer>
      </>
    );
  },
};

/**
 * `depth="full"` takes the whole screen, for a step such as an editor. Nothing shows
 * behind it, so there's no scrim and no corners.
 */
export const FullScreen: Story = {
  args: { depth: "full" },
};

/** No button in the corner. Escape and a press outside still close it. */
export const WithoutACloseButton: Story = {
  args: { hideClose: true },
};

/**
 * A press outside doesn't close it, so a slip doesn't lose a half-filled form. The close
 * button and Escape still do.
 */
export const StaysOpenWhenPressedOutside: Story = {
  args: { closeOnBackdrop: false },
};

/**
 * No close button, and neither Escape nor a press outside closes it: only the buttons at
 * the bottom do.
 */
export const MustBeAnswered: Story = {
  args: { dismissible: false },
  render: (args) => <WithFooter args={args} />,
};

/** While something runs, nothing in the drawer can be pressed and nothing closes it. */
export const Busy: Story = {
  args: { busy: true },
  render: (args) => <WithFooter args={args} />,
};

/** `className` styles the panel, here with your brand's gradient and a line at its edge. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "border-s-8 border-violet-600 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950",
  },
};

/** Named by its own heading, so the name and the visible title cannot drift apart. */
export const NamesItByItsHeading: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    const heading = canvas.getByRole("heading", { name: "Indigo Wax" });
    await expect(panel).toHaveAttribute("aria-labelledby", heading.id);
  },
};

/** The description is read with the heading when the drawer opens. */
export const NamesReadTheDescription: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithDescription.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    await expect(panel).toHaveAccessibleDescription(
      "Twelve swatches, published in March.",
    );
  },
};

/** A swipe down on a bottom drawer's header closes it, with the reason `swipe`; a short drag springs back. */
export const ActionsSwipeDownCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [reason, setReason] = useState("");
    return (
      <>
        <output data-testid="reason">{reason}</output>
        <Drawer
          open={open}
          edge="bottom"
          title="Filters"
          onOpenChange={(next, why) => {
            setOpen(next);
            setReason(why ?? "");
          }}
        >
          Filter the patterns.
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("dialog", { name: "Filters" });
    const header = dialog.querySelector('[data-slot="drawer-header"]')!;
    const drag = (to: number) => {
      fireEvent.pointerDown(header, {
        pointerType: "touch",
        pointerId: 1,
        clientY: 100,
      });
      fireEvent.pointerMove(header, {
        pointerType: "touch",
        pointerId: 1,
        clientY: to,
      });
      fireEvent.pointerUp(header, {
        pointerType: "touch",
        pointerId: 1,
        clientY: to,
      });
    };
    /* A short drag isn't enough. */
    drag(130);
    await expect(dialog).toHaveAttribute("open");
    drag(260);
    await waitFor(() =>
      expect(within(canvasElement).getByTestId("reason")).toHaveTextContent(
        "swipe",
      ),
    );
  },
};

/** Pressing the button opens the drawer, named by its heading. */
export const ActionsOpenShowsThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    await waitFor(async () =>
      expect(
        await canvas.findByRole("dialog", { name: /Indigo Wax/ }),
      ).toBeVisible(),
    );
  },
};

/** `hideClose` takes away only the close button, so a press outside still closes the drawer. */
export const ActionsPressOutsideClosesWithoutACloseButton: Story = {
  ...WithoutACloseButton,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    /* Still leaveable: hideClose takes the button away, not the ways out. */
    await clickBackdrop(panel);
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
  },
};

/** With `closeOnBackdrop` off, a press outside leaves the drawer open with its close button in place. */
export const ActionsPressOutsideKeepsItOpen: Story = {
  ...StaysOpenWhenPressedOutside,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    await clickBackdrop(panel);
    /* Still open after the time a close would take: a closing drawer stays visible while
       it slides out, so visibility alone can't tell staying open from leaving. */
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(panel).toHaveAttribute("open");
    await expect(canvas.getByRole("button", { name: "Close" })).toBeVisible();
  },
};

/**
 * The body is a named region that takes focus, so a keyboard reader can scroll a body
 * with nothing focusable in it (2.1.1).
 */
export const KeyboardScrollsTheBody: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const body = await canvas.findByRole("region", { name: "Indigo Wax" });
    await expect(body).toHaveAttribute("tabindex", "0");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus(),
    );
    await userEvent.tab();
    await expect(body).toHaveFocus();
  },
};

/** With `dismissible` off, Escape leaves the drawer open. There's no close button, and the footer's buttons still show. */
export const KeyboardEscapeKeepsItOpen: Story = {
  ...MustBeAnswered,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    /* dismissible wins: no close button, though the meta leaves hideClose off. */
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(panel).toBeVisible());
    /* The footer still answers it. */
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Apply" })).toBeVisible(),
    );
  },
};

/** Focus starts on the close button, which is the way out of a panel. */
export const FocusStartsOnTheCloseButton: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    await canvas.findByRole("dialog");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus(),
    );
  },
};

/** A drawer that's open as the page loads puts focus on its close button too. */
export const FocusStartsInsideADrawerOpenAtFirst: Story = {
  tags: ["behavior", "!autodocs"],
  render: ({ onOpenChange }) => (
    <Drawer open title="Filters" onOpenChange={onOpenChange}>
      Filter the patterns.
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const dialog = await page.findByRole("dialog", { name: "Filters" });
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Close" }),
      ).toHaveFocus(),
    );
  },
};

/**
 * Closing syncs React's state and hands focus back. Escape is the platform's own and
 * answers real key input only, so the test fires the `close` event it would fire.
 */
export const FocusReturnsWhenItCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Details" });
    await userEvent.click(trigger);
    const panel = await canvas.findByRole("dialog");
    (panel as HTMLDialogElement).close();
    await fireEvent(panel, new Event("close"));
    await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/**
 * Pressing Apply makes the body and footer inert, which would drop focus to the page. It
 * waits on the blocked area instead and goes back to Apply when the work ends (2.4.3).
 */
export const FocusStaysWhenWorkStarts: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <WithFooter args={args} applyingMs={600} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const apply = await canvas.findByRole("button", { name: "Apply" });
    apply.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(apply.closest("[inert]")).not.toBeNull());
    await expect(
      canvasElement.querySelector('[data-slot="drawer-busy"]'),
    ).toHaveFocus();
    await waitFor(() => expect(apply).toHaveFocus());
  },
};

/** The page behind is inert while it is open: the platform's doing, not ours. */
export const FocusStaysOutOfThePageBehind: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Details" });
    await userEvent.click(trigger);
    await canvas.findByRole("dialog");
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await waitFor(() => expect(canvas.getByRole("dialog")).toBeVisible());
  },
};

/** While something runs, the close button and Escape leave the drawer open, and the footer's buttons can't be used. */
export const StatesBusyCannotBeClosed: Story = {
  ...Busy,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    /* aria-disabled, not disabled: focus on it stays when the work begins. */
    const close = canvas.getByRole("button", { name: "Close" });
    await expect(close).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(close);
    await waitFor(() => expect(panel).toBeVisible());
    await expect(panel).toHaveAttribute("closedby", "none");
    /* The footer sits inside the inert subtree, so its actions cannot be activated or
		   tabbed to. Testing Library reads roles from the DOM rather than the real
		   accessibility tree, so the button is still queryable — what proves the block is
		   the inert ancestor, not its absence. */
    const apply = canvas.getByRole("button", { name: "Apply" });
    await expect(apply.closest("[inert]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(panel).toBeVisible());
  },
};

/** The footer's buttons show as soon as the drawer opens, with no need to scroll the form. */
export const LayoutFooterShowsWithoutScrolling: Story = {
  ...WithAForm,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    await canvas.findByRole("dialog");
    /* The actions sit outside the scrolling body, so they are reachable without
		   scrolling to the end of the form. */
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Apply" })).toBeVisible(),
    );
  },
};

/** With `padded={false}`, the body has no space above its content. */
export const LayoutBodyMeetsTheHeader: Story = {
  ...WithoutPadding,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const tablist = await canvas.findByRole("tablist");
    const body = tablist.closest(".overflow-auto") as HTMLElement;
    await expect(getComputedStyle(body).paddingTop).toBe("0px");
  },
};

/** In right-to-left an `end` drawer opens at the left edge of the screen, fully on it. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    /* Closed, it waits off its own edge, so it slides in from the side it lands on:
       the end edge is the left in right to left. */
    const closed =
      document.querySelector<HTMLDialogElement>("dialog[data-edge]")!;
    await expect(getComputedStyle(closed).translate).toBe(
      closed.dataset.edge === "start" ? "100%" : "-100%",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    await waitFor(() => {
      const box = panel.getBoundingClientRect();
      expect(box.left).toBe(0);
      expect(box.right).toBeLessThan(window.innerWidth);
    });
  },
};
