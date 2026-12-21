import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/components/card";

/* Storybook-only: consumers install one theme and never have [data-theme], but the
   generated preview stylesheet rescopes every theme under that attribute — which is
   what lets one page render all four at once. */
const THEMES = [
  {
    name: "lilac",
    character: "soft and crafted",
    notes: "round corners, roomy spacing, a serif display face",
  },
  {
    name: "ocean",
    character: "crisp and technical",
    notes: "tight corners, compact spacing, one grotesque face",
  },
  {
    name: "ember",
    character: "bold and editorial",
    notes: "near-square corners, airy spacing, a high-contrast serif",
  },
  {
    name: "slate",
    character: "quiet and dense",
    notes: "small corners, tight spacing, the system face, near-flat depth",
  },
];

/* The same composition every time: a display heading, body copy, a field, controls,
   and a raised surface — between them they show off type, density, roundness and
   depth, which is everything a theme decides beyond hue. */
function Sample() {
  return (
    <Card elevation="2" size="lg" className="w-full">
      <CardHeader action={<Badge tone="success">Published</Badge>}>
        <CardTitle headingLevel={3} className="font-display">
          Indigo Wax
        </CardTitle>
        <CardDescription>Twelve swatches, by Ada Lovelace.</CardDescription>
      </CardHeader>
      <p className="text-muted text-sm">
        A theme decides how round this card is, how much air sits inside it,
        which face the heading takes, and how far it lifts off the page.
      </p>
      <Input label="Registry path" placeholder="@adire/indigo-wax" />
      <Switch label="Ship it as the default" defaultChecked />
      <div className="flex flex-wrap gap-2">
        <Button>Publish palette</Button>
        <Button variant="outline" tone="neutral">
          Discard
        </Button>
      </div>
    </Card>
  );
}

const meta = {
  title: "Assets/Themes",
  /* The theme toolbar picks one theme for every other story; this page ignores it
	   and scopes each column itself, so all four can be compared at once. */
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * All four themes, same markup, side by side. A theme is not a palette: colour is one
 * of five axes here, and the other four — roundness, density, type and depth — are
 * what make two apps read as different products.
 */
export const AllFourLight: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "2rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
        backgroundColor: "#fff",
        padding: "2rem",
      }}
    >
      {THEMES.map((theme) => (
        /* Each column carries its own theme's page background, so a card is read
				   against the canvas it was designed for rather than a neighbour's. */
        <div
          key={theme.name}
          data-theme={theme.name}
          className="rounded-lg bg-bg p-4"
        >
          <div className="mb-3">
            <p className="font-semibold text-heading">
              {theme.name} — {theme.character}
            </p>
            <p className="text-muted text-xs">{theme.notes}</p>
          </div>
          <Sample />
        </div>
      ))}
    </div>
  ),
};

/** The same four in dark mode, where each theme remaps its semantics but keeps its shape. */
export const AllFourDark: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "2rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
        backgroundColor: "#000",
        padding: "2rem",
      }}
    >
      {THEMES.map((theme) => (
        <div
          key={theme.name}
          data-theme={theme.name}
          data-mode="dark"
          className="rounded-lg bg-bg p-4"
        >
          <div className="mb-3">
            <p className="font-semibold text-heading">
              {theme.name} — {theme.character}
            </p>
            <p className="text-muted text-xs">{theme.notes}</p>
          </div>
          <Sample />
        </div>
      ))}
    </div>
  ),
};

/**
 * Reads back what the browser actually computed for each theme: a resolved height,
 * corner and text size per theme, all different. A theme whose seeds go missing renders
 * without complaint and compiles clean, so this is the story that notices.
 */
export const ResolvesToRealValues: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      {THEMES.map((theme) => (
        <div key={theme.name} data-theme={theme.name}>
          <Button size="md">{theme.name}</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const measured = THEMES.map((theme) => {
      const style = getComputedStyle(
        canvas.getByRole("button", { name: theme.name }),
      );
      return {
        theme: theme.name,
        height: Number.parseFloat(style.height),
        radius: Number.parseFloat(style.borderTopLeftRadius),
        text: Number.parseFloat(style.fontSize),
      };
    });

    for (const one of measured) {
      /* Zero means the var() behind it resolved to nothing. */
      await expect(one.height, `${one.theme} height`).toBeGreaterThan(20);
      await expect(one.text, `${one.theme} text`).toBeGreaterThan(9);
      await expect(one.radius, `${one.theme} radius`).toBeGreaterThan(0);
    }

    /* Four themes that compute the same numbers are one theme in four palettes. */
    const shapes = new Set(
      measured.map((one) => `${one.height}|${one.radius}|${one.text}`),
    );
    await expect(shapes.size).toBe(THEMES.length);
  },
};

/**
 * The axes on their own, so a difference can be read rather than guessed: each column
 * is one theme, each row one decision the theme makes.
 */
export const TheAxes: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "2rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
        backgroundColor: "#fff",
        padding: "2rem",
      }}
    >
      {THEMES.map((theme) => (
        <div
          key={theme.name}
          data-theme={theme.name}
          className="flex flex-col gap-4 rounded-lg bg-bg p-4"
        >
          <p className="font-semibold text-heading">{theme.name}</p>

          {/* Roundness, at three steps plus the roundest the theme allows. */}
          <div className="flex items-end gap-2">
            {(["sm", "lg", "3xl", "full"] as const).map((radius) => (
              <Badge key={radius} radius={radius} tone="primary">
                {radius}
              </Badge>
            ))}
          </div>

          {/* Density: the same button at the same size step. */}
          <Button size="md">Density</Button>

          {/* Type: the display face against the body face. */}
          <div>
            <p className="font-display text-2xl text-heading">Display face</p>
            <p className="text-sm text-text">
              Body copy at the sm step, with the line height this theme pairs
              with it.
            </p>
          </div>

          {/* Depth: the elevation ramp. */}
          <div className="flex gap-2">
            {(["1", "2", "3", "4"] as const).map((elevation) => (
              <Card
                key={elevation}
                elevation={elevation}
                size="xs"
                className="grid place-items-center"
              >
                <span className="text-2xs">{elevation}</span>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};
