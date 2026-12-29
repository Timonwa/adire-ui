import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Carousel } from "@/ui/composites/carousel";

const CLOTHS = [
  { id: "eleko", name: "Eleko", note: "Starch resist, drawn by hand" },
  { id: "oniko", name: "Oniko", note: "Tied with raffia before dyeing" },
  { id: "alabere", name: "Alabere", note: "Stitched in rows, then dyed" },
];

function Slide({ name, note }: { name: string; note: string }) {
  return (
    <figure
      style={{
        display: "grid",
        placeItems: "center",
        minHeight: "10rem",
        background: "var(--neutral-soft)",
        borderRadius: "0.75rem",
        padding: "1rem",
      }}
    >
      <figcaption>
        <strong>{name}</strong> · {note}
      </figcaption>
      <a href="#">See the {name} cloth</a>
    </figure>
  );
}

const meta = {
  title: "Composites/Display/Carousel",
  component: Carousel,
  args: {
    label: "New cloths",
    onIndexChange: fn(),
    children: CLOTHS.map((cloth) => (
      <Slide key={cloth.id} name={cloth.name} note={cloth.note} />
    )),
  },
  argTypes: {
    children: { control: false, description: "The slides, one element each" },
    label: { control: "text", description: "The carousel's accessible name" },
    index: { control: false, description: "The slide shown, to control it" },
    defaultIndex: {
      control: "number",
      description: "The slide shown at first",
    },
    onIndexChange: {
      control: false,
      description: "Called with the new slide's index",
    },
    loop: {
      control: "boolean",
      description: "Goes from the last slide back to the first",
    },
    autoPlayInterval: {
      control: "number",
      description: "Lets the slides turn on their own, after Play",
    },
    labels: {
      control: false,
      description: "The words the carousel shows and reads",
    },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "28rem" }}>{Story()}</div>],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three cloths, one at a time, with Previous, Next and a button for each. */
export const Default: Story = {};

/** Slides that can turn on their own every four seconds, once the reader presses Play. */
export const AutoPlay: Story = {
  args: { autoPlayInterval: 4000, loop: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Next and Previous move, stop at the ends without `loop`, and only the shown slide takes focus. */
export const ButtonsMoveAndStopAtTheEnds: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("region", { name: "New cloths" }),
    ).toHaveAttribute("aria-roledescription", "carousel");
    const previous = canvas.getByRole("button", { name: "Previous slide" });
    await expect(previous).toBeDisabled();
    await expect(
      canvas.getByRole("group", { name: "1 of 3" }),
    ).not.toHaveAttribute("inert");
    await expect(
      canvas.getByRole("group", { name: "2 of 3", hidden: true }),
    ).toHaveAttribute("inert");
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(1);
    await expect(
      canvas.getByRole("group", { name: "2 of 3" }),
    ).not.toHaveAttribute("inert");
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await expect(
      canvas.getByRole("button", { name: "Next slide" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Show slide 3" }),
    ).toHaveAttribute("aria-current", "true");
  },
};

/** A slide's button shows it, and the slides read aloud as they change. */
export const PickerShowsASlide: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const track = canvasElement.querySelector('[data-slot="carousel-track"]');
    await expect(track).toHaveAttribute("aria-live", "polite");
    await userEvent.click(canvas.getByRole("button", { name: "Show slide 3" }));
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(2);
    await expect(
      canvas.getByRole("link", { name: "See the Alabere cloth" }),
    ).toBeVisible();
  },
};

/** Auto-play waits for Play, turns while playing, and stops with Pause. */
export const PlayIsTheReadersChoice: Story = {
  args: { autoPlayInterval: 300, loop: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* Longer than the interval: nothing has moved, since it starts paused. */
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(args.onIndexChange).not.toHaveBeenCalled();
    const play = canvas.getByRole("button", { name: "Play" });
    await userEvent.click(play);
    /* The pointer has gone, but focus is still inside, which holds it still. */
    await userEvent.unhover(play);
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(args.onIndexChange).not.toHaveBeenCalled();
    /* With focus gone too, it turns. */
    play.blur();
    await waitFor(() => expect(args.onIndexChange).toHaveBeenCalled(), {
      timeout: 2000,
    });
    await expect(
      canvasElement.querySelector('[data-slot="carousel-track"]'),
    ).toHaveAttribute("aria-live", "off");
    await userEvent.click(canvas.getByRole("button", { name: "Pause" }));
    await expect(
      canvas.getByRole("button", { name: "Play" }),
    ).toBeInTheDocument();
  },
};

/** In right to left the Previous arrow points right, and Next moves the slides the other way. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("group", { name: "1 of 3" });
    const start = first.getBoundingClientRect().left;
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await waitFor(() =>
      expect(first.getBoundingClientRect().left).toBeGreaterThan(start),
    );
  },
};
