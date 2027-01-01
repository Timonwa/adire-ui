import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { expect, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import { Page, Section } from "./foundation-shared";

/* Storybook-only: an app's theme holds one style, but the generated preview
   stylesheet scopes each style under [data-style], so one page can show every style. */
const STYLES = [
  {
    name: "soft",
    label: "Soft",
    description:
      "Round corners, roomy spacing, soft shadows, unhurried motion. The default look.",
  },
  {
    name: "bold",
    label: "Bold",
    description:
      "Sharp corners, airy spacing, larger and heavier type, deep shadows.",
  },
  {
    name: "balanced",
    label: "Balanced",
    description:
      "Medium corners, standard spacing, light shadows, quick motion.",
  },
  {
    name: "compact",
    label: "Compact",
    description:
      "Small corners, compact spacing, smaller text, nearly flat, quick motion.",
  },
  {
    name: "plain",
    label: "Plain",
    description: "Medium corners and standard spacing, a neutral start.",
  },
  {
    name: "roomy",
    label: "Roomy",
    description:
      "Big round corners, generous spacing, larger type, soft wide shadows.",
  },
  {
    name: "sharp",
    label: "Sharp",
    description:
      "Square corners, hard offset shadows, firm type, quick motion.",
  },
  {
    name: "calm",
    label: "Calm",
    description:
      "Gentle corners, a quiet type scale, barely-there shadows, slow motion.",
  },
  {
    name: "crisp",
    label: "Crisp",
    description:
      "Small corners, tight spacing, thin crisp shadows, the fastest motion.",
  },
] as const;

type StyleName = (typeof STYLES)[number]["name"];

function styleNamed(name: StyleName) {
  const style = STYLES.find((entry) => entry.name === name);
  if (!style) throw new Error(`No style named ${name}`);
  return style;
}

/* Balanced sits alone; every other style is one end of a pair, so each row changes
   one thing and the two columns show how far it goes. */
const PAIRS = [
  {
    title: "Spacing",
    description:
      "Compact keeps spacing and type tight; Roomy makes both generous.",
    ends: ["compact", "roomy"],
  },
  {
    title: "Corners",
    description:
      "Sharp has square corners; Soft has round ones and is the default.",
    ends: ["sharp", "soft"],
  },
  {
    title: "Presence",
    description:
      "Plain is quiet and neutral; Bold has heavy type and deep shadows.",
    ends: ["plain", "bold"],
  },
  {
    title: "Pace",
    description:
      "Crisp moves fast with thin shadows; Calm moves slowly with barely-there shadows.",
    ends: ["crisp", "calm"],
  },
] as const satisfies readonly {
  title: string;
  description: string;
  ends: readonly [StyleName, StyleName];
}[];

type KeyValues = {
  radius: string;
  density: string;
  ratio: string;
  shadow: string;
  speed: string;
};

/* Reads the seeds the column resolved, so the numbers come from the style files
   rather than a copy here that could drift from them. */
function useKeyValues(): [React.RefObject<HTMLDivElement | null>, KeyValues] {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<KeyValues>({
    radius: "",
    density: "",
    ratio: "",
    shadow: "",
    speed: "",
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const style = getComputedStyle(element);
    const read = (token: string) => style.getPropertyValue(token).trim();
    const alpha = Math.round(Number.parseFloat(read("--depth-alpha")) * 100);
    setValues({
      radius: read("--radius"),
      density: read("--density"),
      ratio: read("--type-ratio"),
      shadow: `${read("--depth-y")} drop, ${read("--depth-blur")} blur, ${alpha}%`,
      speed: read("--duration-base"),
    });
  }, []);
  return [ref, values];
}

/* The same card in every column: corners, padding, type, a shadow and a control
   between them show everything a style decides. */
function Sample() {
  return (
    <Card elevation="2" size="md" className="w-full">
      <CardHeader>
        <CardTitle headingLevel={4}>Indigo wax</CardTitle>
        <CardDescription>
          Twelve swatches from the Saturday market.
        </CardDescription>
      </CardHeader>
      <p className="text-sm text-muted">
        Dyed in two dips, with a wax resist pattern of small circles.
      </p>
      <Input label="Palette name" placeholder="Indigo wax" />
      <div>
        <Button>Publish palette</Button>
      </div>
    </Card>
  );
}

function StyleColumn({ style }: { style: (typeof STYLES)[number] }) {
  const [ref, values] = useKeyValues();
  const rows: [string, string][] = [
    ["Radius", values.radius],
    ["Density", values.density],
    ["Type ratio", values.ratio],
    ["Shadow", values.shadow],
    ["Speed", values.speed],
  ];
  return (
    <div ref={ref} data-style={style.name} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg text-heading">{style.label}</h3>
        <p className="text-sm text-muted">{style.description}</p>
      </div>
      <Sample />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-muted">{term}</dt>
            <dd className="font-mono text-text">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const meta = {
  title: "Foundations/Styles",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Balanced first, as the middle, then four pairs of opposite styles, each rendering
 * the same card in the default theme's colors. A theme is a style plus colors and fonts;
 * the style is the part that sets corners, spacing, type, depth and motion.
 */
export const AllStyles: Story = {
  render: () => (
    <Page>
      <Section
        title="Styles"
        description="A style sets how round corners are, how much room sits inside a component, how large type runs and how it steps up, how far surfaces lift off the page, and how quickly things move. Every theme starts from one style, then adds its colors and fonts."
      >
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="text-sm text-text">
              The middle: medium everything, the point between all the pairs.
            </p>
            <StyleColumn style={styleNamed("balanced")} />
          </div>
        </div>
      </Section>
      {PAIRS.map((pair) => (
        <Section
          key={pair.title}
          title={pair.title}
          description={pair.description}
        >
          <div className="grid gap-8 sm:grid-cols-2">
            {pair.ends.map((name) => (
              <StyleColumn key={name} style={styleNamed(name)} />
            ))}
          </div>
        </Section>
      ))}
    </Page>
  ),
};

/**
 * Reads back what the browser computed for a button in each style: a height, a corner
 * and a text size, different for every style. A scope that goes missing still renders
 * and compiles, in the default look, so this is the story that notices.
 */
export const ResolvesToRealValues: Story = {
  tags: ["behavior", "!autodocs"],
  /* About the default theme itself, so it keeps its style in the compact pass too. */
  globals: { style: "default" },
  render: () => (
    <div className="flex flex-wrap gap-4 p-6">
      <Button>Default</Button>
      {STYLES.map((style) => (
        <div key={style.name} data-style={style.name}>
          <Button>{style.label}</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shape = (name: string) => {
      const style = getComputedStyle(canvas.getByRole("button", { name }));
      return [style.height, style.borderTopLeftRadius, style.fontSize].join(
        "|",
      );
    };
    const shapes = STYLES.map((style) => shape(style.label));

    /* Two styles that compute the same numbers are one style under two names. */
    await expect(new Set(shapes).size).toBe(STYLES.length);
    /* The default theme is built on Soft, so outside any scope a button matches it,
       and not Bold. */
    await expect(shape("Default")).toBe(shape("Soft"));
    await expect(shape("Default")).not.toBe(shape("Bold"));
  },
};
