import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { Lightbox, type LightboxPhoto } from "@/ui/composites/lightbox";
import { Button } from "@/ui/base/button";
import { PhotoGrid } from "@/ui/composites/photo-grid";

const swatch = (w: number, h: number, hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 45% 62%)"/></svg>`,
  )}`;

const PHOTOS: LightboxPhoto[] = [
  {
    src: swatch(1600, 1000, 20),
    alt: "Indigo cloth",
    width: 1600,
    height: 1000,
  },
  {
    src: swatch(900, 1200, 200),
    alt: "Cloth drying",
    width: 900,
    height: 1200,
  },
  {
    src: swatch(1200, 1200, 140),
    alt: "Folded wrapper",
    width: 1200,
    height: 1200,
  },
];

/* The viewer loads lazily on first open, which under a busy test run can take longer than
   waitFor's one-second default; later waits in a story don't need this. */
const FIRST_OPEN = { timeout: 5000 };

const rootRef = createRef<HTMLDivElement>();

const meta = {
  title: "Composites/Overlay/Lightbox",
  component: Lightbox,
  args: {
    photos: PHOTOS,
    open: false,
    onOpenChange: fn(),
  },
  argTypes: {
    photos: { control: false, description: "The photos to step through" },
    open: {
      control: false,
      description: "Whether the viewer is open, set from your own state",
    },
    index: {
      control: false,
      description:
        "The index of the photo on screen, such as the one clicked in a grid",
    },
    onIndexChange: {
      control: false,
      description: "Called with the new index when the reader moves",
    },
    onOpenChange: {
      control: false,
      description: "Called with `false` when the reader closes the viewer",
    },
    thumbnails: {
      control: "boolean",
      description: "Shows a strip of thumbnails along the bottom",
    },
    zoom: {
      control: "boolean",
      description:
        "Lets the reader zoom with a pinch, the wheel or a double-click",
    },
    counter: {
      control: "boolean",
      description: "Shows the photo's position, such as 3 of 12",
    },
    fullscreen: {
      control: "boolean",
      description: "Shows a button that fills the whole screen with the viewer",
    },
    download: {
      control: "boolean",
      description: "Shows a button that saves the photo on screen",
    },
    labels: {
      control: false,
      description: "The viewer's words, to replace its English defaults",
    },
    className: {
      control: "text",
      description: "Classes for the viewer's root element",
    },
    ref: {
      control: false,
      description: "Reaches the viewer's root element while it's open",
    },
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [index, setIndex] = useState<number>();
    return (
      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          /* A definite width with a cap, not a percentage: the album measures its
					   container, and a percentage against a shrink-to-fit parent resolves to
					   zero — which draws no gallery at all. max-width keeps it responsive. */
          width: "34rem",
          maxWidth: "100%",
        }}
      >
        <PhotoGrid
          photos={PHOTOS.map((photo) => ({
            src: photo.src,
            alt: photo.alt,
            width: photo.width ?? 1,
            height: photo.height ?? 1,
          }))}
          label="Adire workshop"
          rowHeight={120}
          onPhotoClick={setIndex}
        />
        <Lightbox
          {...args}
          open={index !== undefined}
          index={index}
          onIndexChange={setIndex}
          onOpenChange={() => setIndex(undefined)}
        />
      </div>
    );
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A button that opens the photos at full size, starting with the first. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>View the photos</Button>
        <Lightbox {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
};

/** A strip of small photos, for a set to browse. */
export const WithThumbnails: Story = {
  args: { thumbnails: true },
};

/** Captions ride under the picture. */
export const WithCaptions: Story = {
  args: {
    photos: PHOTOS.map((photo, index) => ({
      ...photo,
      caption: `Plate ${index + 1}: ${photo.alt}`,
    })),
  },
};

/** Adds the full screen and download buttons to the toolbar, for a set worth keeping. */
export const WithFullscreenAndDownload: Story = {
  args: { fullscreen: true, download: true },
};

/** `zoom={false}`, for photos with no detail worth a closer look. */
export const WithoutZoom: Story = {
  args: { zoom: false },
};

/** `counter={false}`, for a small set. */
export const WithoutCounter: Story = {
  args: { counter: false },
};

/** `labels` replaces every word the viewer says, here in French. */
export const WithYourOwnWords: Story = {
  args: {
    labels: {
      previous: "Précédente",
      next: "Suivante",
      close: "Fermer",
      lightbox: "Visionneuse",
    },
  },
};

/** `className` styles the viewer, here with your brand's gradient behind the photo. Press a photo to see it. */
export const CustomClasses: Story = {
  args: { className: "bg-linear-to-br from-violet-950 to-fuchsia-900" },
};

/** `labels` renames the viewer's previous, next and close buttons, with no English name left on Next. */
export const NamesTheButtonsInYourOwnWords: Story = {
  ...WithYourOwnWords,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cloth drying" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    const inViewer = within(viewer);
    await expect(
      inViewer.getByRole("button", { name: "Précédente" }),
    ).toBeInTheDocument();
    await expect(
      inViewer.getByRole("button", { name: "Suivante" }),
    ).toBeInTheDocument();
    await expect(
      inViewer.getByRole("button", { name: "Fermer" }),
    ).toBeInTheDocument();
    await expect(inViewer.queryByRole("button", { name: "Next" })).toBeNull();
  },
};

/** Opening reports the index it opened on, so the caller stays the source of truth. */
export const ActionsOpenOnThePressedPhoto: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Folded wrapper" }),
    );
    /* The slide announced is the one that was chosen, not the first of the set. */
    await waitFor(
      async () =>
        expect(
          document.querySelector(
            '.yarl__slide_current img[alt="Folded wrapper"]',
          ),
        ).toBeInTheDocument(),
      FIRST_OPEN,
    );
  },
};

/** Download saves through a plain link, so the component itself fetches nothing. */
export const ActionsDownloadFetchesNothing: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    download: true,
    photos: PHOTOS.map((photo) => ({
      ...photo,
      downloadSrc: `${photo.src}#original`,
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cloth drying" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    /* Stop the link from opening a tab, and watch for any request the library might send. */
    const click = spyOn(
      HTMLAnchorElement.prototype,
      "click",
    ).mockImplementation(() => {});
    const request = spyOn(XMLHttpRequest.prototype, "open");
    try {
      await userEvent.click(
        within(viewer).getByRole("button", { name: "Download" }),
      );
      await expect(click).toHaveBeenCalledTimes(1);
      const link = click.mock.contexts[0] as unknown as HTMLAnchorElement;
      await expect(link.href).toContain("#original");
      await expect(link.hasAttribute("download")).toBe(true);
      await expect(request).not.toHaveBeenCalled();
    } finally {
      click.mockRestore();
      request.mockRestore();
    }
  },
};

/** `ref` reaches the viewer's root while it's open, with `className` on it, and clears on close. */
export const ActionsRefReachesTheViewer: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [index, setIndex] = useState<number>();
    return (
      <div>
        <button type="button" onClick={() => setIndex(0)}>
          Open the viewer
        </button>
        <Lightbox
          {...args}
          ref={rootRef}
          className="workshop-viewer"
          open={index !== undefined}
          index={index}
          onOpenChange={() => setIndex(undefined)}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(rootRef.current).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Open the viewer" }),
    );
    await waitFor(
      () =>
        expect(rootRef.current?.classList.contains("yarl__root")).toBe(true),
      FIRST_OPEN,
    );
    await expect(rootRef.current?.classList.contains("workshop-viewer")).toBe(
      true,
    );
    await userEvent.click(
      within(rootRef.current as HTMLElement).getByRole("button", {
        name: "Close",
      }),
    );
    await waitFor(() => expect(rootRef.current).toBeNull());
  },
};

/** Pressing the button opens the viewer. */
export const ActionsOpenShowsTheViewer: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "View the photos" }),
    );
    await waitFor(
      () =>
        expect(document.querySelector(".yarl__container")).toBeInTheDocument(),
      FIRST_OPEN,
    );
  },
};

/** Arrow keys move through the set, in reading order. */
export const KeyboardMovesThroughTheSet: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Indigo cloth" }));
    await waitFor(
      () =>
        expect(document.querySelector(".yarl__container")).toBeInTheDocument(),
      FIRST_OPEN,
    );
    /* Toward the end of the set: Left in right-to-left. */
    const isRightToLeft = document.documentElement.dir === "rtl";
    await userEvent.keyboard(isRightToLeft ? "{ArrowLeft}" : "{ArrowRight}");
    await waitFor(async () =>
      expect(
        document.querySelector('.yarl__slide_current img[alt="Cloth drying"]'),
      ).toBeInTheDocument(),
    );
  },
};

/** With `download`, the open viewer has a Download button. */
export const LayoutDownloadJoinsTheToolbar: Story = {
  ...WithFullscreenAndDownload,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cloth drying" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    await expect(
      within(viewer).getByRole("button", { name: "Download" }),
    ).toBeInTheDocument();
  },
};

/** In right-to-left ArrowLeft goes to the next photo, and Next sits on the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Indigo cloth" }));
    const viewer = await waitFor(() => {
      const element = document.querySelector<HTMLElement>(".yarl__root");
      expect(element).not.toBeNull();
      return element as HTMLElement;
    }, FIRST_OPEN);
    const middle = (name: string) => {
      const box = within(viewer)
        .getByRole("button", { name })
        .getBoundingClientRect();
      return box.left + box.width / 2;
    };
    await expect(middle("Next")).toBeLessThan(middle("Previous"));
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(
        document.querySelector('.yarl__slide_current img[alt="Cloth drying"]'),
      ).toBeInTheDocument(),
    );
  },
};
