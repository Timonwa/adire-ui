import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within, spyOn } from "storybook/test";
import { Link } from "@/ui/base/link";
import { Card, CardDescription, CardTitle } from "@/ui/composites/card";
import { Carousel } from "@/ui/composites/carousel";

const CLOTHS = [
  { id: "eleko", name: "Eleko", note: "Starch resist, drawn by hand" },
  { id: "oniko", name: "Oniko", note: "Tied with raffia before dyeing" },
  { id: "alabere", name: "Alabere", note: "Stitched in rows, then dyed" },
];

function Slide({ name, note }: { name: string; note: string }) {
  return (
    <Card className="min-h-40 items-center justify-center">
      <div className="text-center">
        <CardTitle>{name}</CardTitle>
        <CardDescription>{note}</CardDescription>
      </div>
      <Link href="#" variant="underline">
        See the {name} cloth
      </Link>
    </Card>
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
      description:
        "Turns the slides on their own, every this many milliseconds",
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

/** `defaultIndex` picks the slide shown first, counted from 0. */
export const StartsOnAnotherSlide: Story = {
  args: { defaultIndex: 1 },
};

/** Slides that turn on their own every three seconds, with a button to pause them. */
export const AutoPlay: Story = {
  args: { autoPlayInterval: 3000, loop: true },
};

/** `className` on the component reaches the slides and the dots inside it, here for a gradient on both. */
export const CustomClasses: Story = {
  args: {
    className:
      "[&_figure]:bg-linear-to-r! [&_figure]:from-violet-500/20 [&_figure]:to-fuchsia-500/20 [&_[aria-current]>span]:w-8 [&_[aria-current]>span]:bg-linear-to-r [&_[aria-current]>span]:from-violet-600 [&_[aria-current]>span]:to-fuchsia-600",
  },
};

/** Next and Previous move, stop at the ends without `loop`, and only the shown slide takes focus. */
export const ActionsMoveAndStopAtTheEnds: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Auto-play starts by itself, stops with Pause, and starts again as soon as Play is pressed, with the pointer and focus still on the button. */
export const ActionsPlayUntilPaused: Story = {
  tags: ["behavior", "!autodocs"],
  args: { autoPlayInterval: 300, loop: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(args.onIndexChange).toHaveBeenCalled(), {
      timeout: 2000,
    });
    await expect(
      canvasElement.querySelector('[data-slot="carousel-track"]'),
    ).toHaveAttribute("aria-live", "off");
    await userEvent.click(canvas.getByRole("button", { name: "Pause" }));
    const moves = args.onIndexChange as ReturnType<typeof fn>;
    moves.mockClear();
    /* Longer than the interval: paused, nothing moves. */
    await new Promise((resolve) => setTimeout(resolve, 700));
    await expect(moves).not.toHaveBeenCalled();
    const play = canvas.getByRole("button", { name: "Play" });
    await userEvent.click(play);
    await expect(play).toHaveFocus();
    await waitFor(() => expect(moves).toHaveBeenCalled(), { timeout: 2000 });
  },
};

/** A slide's button shows it, and the slides read aloud as they change. */
export const AnnouncementsReadTheShownSlide: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The slides hold still while the reader points at them or tabs into the carousel, and go on after. */
export const StatesHoldStillForTheReader: Story = {
  tags: ["behavior", "!autodocs"],
  args: { autoPlayInterval: 300, loop: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const moves = args.onIndexChange as ReturnType<typeof fn>;
    const track = canvasElement.querySelector<HTMLElement>(
      '[data-slot="carousel-track"]',
    )!;
    const staysStill = async () => {
      await waitFor(() => expect(track).toHaveAttribute("aria-live", "polite"));
      moves.mockClear();
      await new Promise((resolve) => setTimeout(resolve, 700));
      await expect(moves).not.toHaveBeenCalled();
    };
    const goesOn = () =>
      waitFor(() => expect(moves).toHaveBeenCalled(), { timeout: 2000 });

    await userEvent.hover(track);
    await staysStill();
    await userEvent.unhover(track);
    await goesOn();

    /* A simulated Tab stops at the inert slides, which a browser passes over. */
    const previous = canvas.getByRole("button", { name: "Previous slide" });
    previous.focus();
    await staysStill();
    previous.blur();
    await goesOn();
  },
};

/** With reduced motion asked for, the slides wait for Play. */
export const StatesReducedMotionWaitsForPlay: Story = {
  tags: ["behavior", "!autodocs"],
  args: { autoPlayInterval: 300, loop: true },
  beforeEach: () => {
    const matchMedia = window.matchMedia.bind(window);
    const spy = spyOn(window, "matchMedia").mockImplementation((query) =>
      matchMedia(query.includes("prefers-reduced-motion") ? "all" : query),
    );
    return () => spy.mockRestore();
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await new Promise((resolve) => setTimeout(resolve, 700));
    await expect(args.onIndexChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Play" }));
    await waitFor(() => expect(args.onIndexChange).toHaveBeenCalled(), {
      timeout: 2000,
    });
  },
};

/** In right to left the Previous arrow points right, and Next moves the slides the other way. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
