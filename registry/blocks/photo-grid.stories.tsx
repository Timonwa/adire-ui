import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import {
	type Photo,
	PHOTO_GRID_RADII,
	PhotoGrid,
} from "@/components/ui/blocks/photo-grid";
import { GAPS } from "@/lib/utils/scales";

/* Inline SVG data URLs: a story should not depend on a network, and these carry
   real proportions so the justified rows do what they do in production. */
const swatch = (w: number, h: number, hue: number) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 45% 62%)"/></svg>`,
	)}`;

const PHOTOS: Photo[] = [
	{
		src: swatch(1600, 1000, 20),
		alt: "Indigo vat, wide",
		width: 1600,
		height: 1000,
	},
	{
		src: swatch(900, 1200, 200),
		alt: "Cloth drying, tall",
		width: 900,
		height: 1200,
	},
	{
		src: swatch(1200, 1200, 140),
		alt: "Folded wrapper",
		width: 1200,
		height: 1200,
	},
	{
		src: swatch(1800, 900, 300),
		alt: "Workshop bench",
		width: 1800,
		height: 900,
	},
	{
		src: swatch(1000, 1400, 40),
		alt: "Tied resist pattern",
		width: 1000,
		height: 1400,
	},
	{
		src: swatch(1500, 1100, 260),
		alt: "Stamped motif",
		width: 1500,
		height: 1100,
	},
	{ src: swatch(1300, 800, 90), alt: "Dye trays", width: 1300, height: 800 },
];

const meta = {
	title: "Blocks/Display/PhotoGrid",
	component: PhotoGrid,
	args: {
		photos: PHOTOS,
		label: "Adire workshop",
		rowHeight: 180,
		gap: "sm",
		radius: "md",
	},
	argTypes: {
		photos: { control: false },
		label: { control: "text", description: "Accessible name for the list" },
		rowHeight: {
			control: "number",
			description: "Target height for a row, in px",
		},
		gap: {
			control: "inline-radio",
			options: [...GAPS],
		},
		radius: {
			control: "select",
			options: [...PHOTO_GRID_RADII],
		},
		onOpen: { control: false, description: "Makes each tile a button" },
	},
	parameters: { layout: "padded" },
} satisfies Meta<typeof PhotoGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each row's height is computed so the row fills the width; nothing is cropped. */
export const Default: Story = {};

/** Taller rows show fewer, larger photos per row. */
export const TallerRows: Story = {
	args: { rowHeight: 260 },
};

/** No gap and no rounding, for a mosaic that reads as one surface. */
export const TightGap: Story = {
	args: { gap: "none", radius: "none" },
};

/** Captions surface on hover and on keyboard focus, over a scrim. */
export const WithCaptions: Story = {
	args: {
		onOpen: fn(),
		photos: PHOTOS.map((photo, index) => ({
			...photo,
			caption: `Plate ${index + 1}`,
		})),
	},
};

/**
 * With `onOpen` each tile becomes a button that reports its index. Wiring that to
 * Lightbox is yours, so the gallery is useful on its own — and a route change is
 * just as valid an answer as an overlay.
 */
export const OpeningReportsTheIndex: Story = {
	args: { onOpen: fn() },
	render: function Render(args) {
		const [opened, setOpened] = useState<number>();
		return (
			<div style={{ display: "grid", gap: "0.75rem" }}>
				<p className="text-muted text-sm">
					{opened === undefined
						? "Open a photo"
						: `Opened ${PHOTOS[opened].alt}`}
				</p>
				<PhotoGrid
					{...args}
					onOpen={(index) => {
						setOpened(index);
						args.onOpen?.(index);
					}}
				/>
			</div>
		);
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Folded wrapper" }),
		);
		await expect(args.onOpen).toHaveBeenCalledWith(2);
		await expect(canvas.getByText("Opened Folded wrapper")).toBeVisible();
	},
};

/** One photo still lays out as a row rather than stretching to fill the width. */
export const SinglePhoto: Story = {
	args: { photos: PHOTOS.slice(0, 1) },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A named region rather than a list: the rows are a layout, not an ordered set, and
 * each photo carries its own alt text. The name is what a screen reader offers when
 * skipping between regions of the page.
 */
export const NamedGalleryRegion: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const gallery = canvas.getByRole("region", { name: "Adire workshop" });
		await expect(
			within(gallery).getAllByRole("img", { hidden: true }),
		).toHaveLength(PHOTOS.length);
		await expect(canvas.getByAltText("Cloth drying, tall")).toBeVisible();
	},
};

/** Openable tiles are real buttons: walkable by Tab, fired by Enter. */
export const KeyboardOpens: Story = {
	args: { onOpen: fn() },
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.tab();
		const first = canvas.getByRole("button", { name: "Indigo vat, wide" });
		await expect(first).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(args.onOpen).toHaveBeenCalledWith(0);
	},
};
