import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Tabs } from "@/ui/composites/tabs";
import {
  DRAWER_DEPTHS,
  DRAWER_RADII,
  Drawer,
  type DrawerEdge,
  type DrawerDepth,
} from "@/ui/composites/drawer";
import { SIZES, type Size } from "@/lib/utils/scales";

/* The commonest drawer holds information, not inputs — a record opened beside the list
   it came from. Long enough that the body's height and its scrolling are visible; with two
   rows a drawer from the top looks like a bar. */
function Details() {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {[
        ["Author", "Ada Lovelace"],
        ["Installs", "24,000"],
        ["Swatches", "12"],
        ["Published", "4 March 2026"],
        ["Lowest contrast", "4.8:1"],
        ["Registry path", "@adire-ui/indigo-wax"],
      ].map(([term, value]) => (
        <div key={term} className="col-span-2 grid grid-cols-subgrid">
          <dt className="text-muted">{term}</dt>
          <dd className="text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* A form is what gives a footer something to do, so only the stories about the footer use
   one. */
function Fields() {
  return (
    <div className="flex flex-col gap-3">
      <Input label="Author" placeholder="Ada Lovelace" />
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
    description: "Twelve swatches, published in March.",
    edge: "end",
    depth: "md",
    size: "md",
    dismissible: true,
    busy: false,
    padded: true,
    hideClose: false,
    closeOnBackdrop: true,
    open: false,
    onOpenChange: () => {},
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
        <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
          Details
        </Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
          <Details />
        </Drawer>
      </>
    );
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A drawer from the reading end, with a heading, a scrolling body and pinned actions. */
export const Default: Story = {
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

/**
 * `padded={false}` for content that pins itself to the top: a tab strip has to meet
 * the header, and the body's padding would leave a gap the list scrolls through.
 */
export const UnpaddedBody: Story = {
  args: { padded: false },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="outline" tone="neutral" onClick={() => setOpen(true)}>
          Details
        </Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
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
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const tablist = await canvas.findByRole("tablist");
    const body = tablist.closest(".overflow-auto") as HTMLElement;
    await expect(getComputedStyle(body).paddingTop).toBe("0px");
  },
};

/**
 * How far it comes in, at every step: a width on the side edges, a height on the others.
 * `full` is on the ladder like the rest; what it does beyond measuring the panel has its
 * own story, Full takeover.
 */
export const Widths: Story = {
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

/** Padding, the heading and the close button, at every step. */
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

/**
 * Every edge it comes from. `start` and `end` are logical, so they follow the writing
 * direction rather than meaning left and right; the two of them fill the screen's height,
 * while `top` and `bottom` fill its width and take their measure from the same ladder.
 */
export const Edges: Story = {
  render: function Render(args) {
    const [openEdge, setOpenEdge] = useState<DrawerEdge | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {(["start", "end", "top", "bottom"] as const).map((edge) => (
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

/**
 * A footer, for a drawer you submit rather than read. It is pinned below the scrolling
 * body, so the actions stay reachable however long the form is, which is the whole reason
 * a form belongs in a drawer rather than a popover.
 */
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

/**
 * The whole screen, for a step that deserves the viewport, such as an editor or an import
 * wizard.
 * Every edge of the panel meets an edge of the screen, so there is no scrim, no border and
 * no rounded corner: nothing is left showing behind it to dim or to frame.
 */
export const FullTakeover: Story = {
  args: { depth: "full" },
};

/**
 * No close button, but still dismissible by the backdrop and Escape, for a panel whose
 * footer already offers the way out.
 */
export const WithoutACloseButton: Story = {
  args: { hideClose: true },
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

/**
 * A stray click on the backdrop no longer discards a half-filled form. The close button
 * and Escape still work: this prop guards against the accident, not against leaving.
 */
export const BackdropIgnoresStrayClicks: Story = {
  args: { closeOnBackdrop: false },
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
 * Nothing dismisses it (no close button, no backdrop, no Escape), for a panel that has to
 * be resolved rather than abandoned. Its footer owns the only way out, which is why the
 * actions there are the answers and not a "clear".
 */
export const MustBeAnswered: Story = {
  args: { dismissible: false },
  render: (args) => <WithFooter args={args} />,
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

/**
 * While something inside is running, every way out is shut and the body and footer go with
 * it: a form half-saved with the panel gone is worse than a wait. The footer's own buttons
 * are blocked too, which the panel could not do by disabling them one by one.
 */
export const Busy: Story = {
  args: { busy: true },
  render: (args) => <WithFooter args={args} />,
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Focus starts on the close button, which is the way out of a panel. */
export const FocusStartsOnTheWayOut: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    await canvas.findByRole("dialog");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus(),
    );
  },
};

/** Named by its own heading, so the name and the visible title cannot drift apart. */
export const NamedForAssistiveTech: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    const heading = canvas.getByRole("heading", { name: "Indigo Wax" });
    await expect(panel).toHaveAttribute("aria-labelledby", heading.id);
  },
};

/**
 * Closing syncs React's state and hands focus back. Escape is the platform's own and
 * answers real key input only, so the test fires the `close` event it would fire.
 */
export const ClosingSyncsStateAndReturnsFocus: Story = {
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

/** The page behind is inert while it is open: the platform's doing, not ours. */
export const PageBehindIsInert: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Details" });
    await userEvent.click(trigger);
    await canvas.findByRole("dialog");
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await waitFor(() => expect(canvas.getByRole("dialog")).toBeVisible());
  },
};

/**
 * The body is a named region that takes focus, so a keyboard reader can scroll a body
 * with nothing focusable in it (2.1.1).
 */
export const BodyIsANamedScrollableRegion: Story = {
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

/** The description is read with the heading when the drawer opens. */
export const DescribedByItsDescription: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const panel = await canvas.findByRole("dialog");
    await expect(panel).toHaveAccessibleDescription(
      "Twelve swatches, published in March.",
    );
  },
};

/**
 * Pressing Apply makes the body and footer inert, which would drop focus to the page. It
 * waits on the blocked area instead and goes back to Apply when the work ends (2.4.3).
 */
export const FocusStaysWhenWorkStarts: Story = {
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

/** Focus starts on the close button itself, not a box around it. */
export const FocusStartsOnTheCloseButton: Story = {
  render: () => (
    <Drawer open title="Filters" onOpenChange={() => {}}>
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

/** A swipe down on a bottom drawer's header closes it, with the reason `swipe`; a short drag springs back. */
export const SwipeDownCloses: Story = {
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

/** In right-to-left an `end` drawer opens at the left edge of the screen, fully on it. */
export const RightToLeft: Story = {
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
