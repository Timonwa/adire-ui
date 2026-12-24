"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/base/button";
import type { StyleSeeds } from "@/lib/types";
import { Slider } from "@/ui/components/slider";
import { CodeFrame } from "@/ui/blocks/CodePanel";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { getExampleUrl } from "@/lib/utils";

/* Balanced on its own row, then each opposite pair side by side after its caption. */
const PAIRS: [string, string, string][] = [
  ["Spacing", "compact", "roomy"],
  ["Corners", "sharp", "soft"],
  ["Presence", "plain", "bold"],
  ["Pace", "crisp", "calm"],
];

const round = (value: number, places: number) =>
  Number(value.toFixed(places)).toString();

/** Pick a style or move a seed, and a real Adire card follows; the override it makes is beside it. */
export function DesignSystemDemo({
  styles,
  initial,
}: {
  styles: StyleSeeds[];
  initial: string;
}) {
  const start = styles.find((style) => style.id === initial) ?? styles[0];
  const [chosen, setChosen] = useState(start?.id ?? "");
  const [seeds, setSeeds] = useState<StyleSeeds | undefined>(start);
  const args = useMemo(
    () =>
      seeds
        ? { radius: seeds.radius, density: seeds.density, depth: seeds.depth }
        : undefined,
    [seeds],
  );
  if (!seeds || !start) return null;

  const choose = (id: string) => {
    const style = styles.find((candidate) => candidate.id === id);
    if (!style) return;
    setChosen(id);
    setSeeds(style);
  };
  const styleButton = (id: string, full = false) => {
    const style = styles.find((candidate) => candidate.id === id);
    if (!style) return null;
    return (
      <Button
        key={id}
        variant="outline"
        tone="neutral"
        size="sm"
        aria-pressed={chosen === id}
        onClick={() => choose(id)}
        className={`h-auto justify-start rounded-md border-border px-2.5 py-1.5 text-xs font-normal text-text hover:border-border-strong aria-pressed:border-heading aria-pressed:text-heading ${full ? "col-span-3" : ""}`}
      >
        {style.name}
      </Button>
    );
  };
  const slider = (
    label: string,
    value: number,
    shown: string,
    min: number,
    max: number,
    step: number,
    onValue: (value: number) => void,
  ) => (
    <Slider
      label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      formatValue={() => shown}
      onValueChange={onValue}
    />
  );

  const radius = `${round(seeds.radius, 3)}rem`;
  const density = `${round(seeds.density, 3)}rem`;
  const depth = `${seeds.depth}px`;
  const baseName =
    styles.find((style) => style.id === chosen)?.name ?? start.name;
  const comment = `/* Starts from the ${baseName.toLowerCase()} style */`;
  const overrides = `${comment}\n\n:root {\n  --radius: ${radius};\n  --density: ${density};\n  --depth-y: ${depth};\n}`;

  return (
    <div className="mt-14 grid overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-3 lg:grid-cols-[18rem_1fr_20rem]">
      <div className="flex flex-col gap-6 border-b border-border p-6 text-sm lg:border-e lg:border-b-0">
        <div className="flex flex-col gap-2" role="group" aria-label="Style">
          <span className="text-xs font-medium text-muted">Style</span>
          <div className="grid grid-cols-[3.5rem_1fr_1fr] items-center gap-1.5">
            {styleButton("balanced", true)}
            {PAIRS.map(([caption, first, second]) => [
              <span key={caption} className="text-[0.6875rem] text-subtle">
                {caption}
              </span>,
              styleButton(first),
              styleButton(second),
            ])}
          </div>
        </div>
        {slider("Radius", seeds.radius, radius, 0, 1.75, 0.0625, (value) =>
          setSeeds({ ...seeds, radius: value }),
        )}
        {slider("Density", seeds.density, density, 0.18, 0.32, 0.005, (value) =>
          setSeeds({ ...seeds, density: value }),
        )}
        {slider("Depth", seeds.depth, depth, 0, 12, 1, (value) =>
          setSeeds({ ...seeds, depth: value }),
        )}
        <Button
          variant="outline"
          tone="neutral"
          size="xs"
          start={<RotateCcw />}
          onClick={() => choose(start.id)}
          className="mt-auto w-fit border-border font-normal text-muted"
        >
          Reset
        </Button>
      </div>
      {/* The release's Card in its frame, in the seeds sent from here; it grows to the card's height. */}
      <PreviewStage
        src={getExampleUrl("style-card")}
        title="Card preview, in the chosen style"
        args={args}
        fitHeight
        className="min-h-80"
      />
      <div className="flex flex-col border-t border-border lg:border-t-0 lg:border-s">
        {/* Colored by hand in the code colors: one fixed shape, so the page loads no highlighter. */}
        <CodeFrame
          bare
          title="overrides.css"
          copyText={overrides}
          frameClassName="flex-1"
          className="text-(--code-foreground)"
        >
          <span className="text-(--code-token-comment)">{comment}</span>
          {"\n\n:root "}
          <span className="text-(--code-token-punctuation)">{"{"}</span>
          {"\n  --radius: "}
          <span className="text-(--code-token-constant)">{radius}</span>
          <span className="text-(--code-token-punctuation)">;</span>
          {"\n  --density: "}
          <span className="text-(--code-token-constant)">{density}</span>
          <span className="text-(--code-token-punctuation)">;</span>
          {"\n  --depth-y: "}
          <span className="text-(--code-token-constant)">{depth}</span>
          <span className="text-(--code-token-punctuation)">;</span>
          {"\n"}
          <span className="text-(--code-token-punctuation)">{"}"}</span>
        </CodeFrame>
        <CodeFrame
          bare
          tone="dark"
          copyText="npx adire check"
          frameClassName="border-t"
          className="text-xs text-base-300"
        >
          <code>
            <span className="line">
              <span className="text-base-400 select-none">$</span> npx adire
              check
            </span>
            <span className="line text-success-300">
              mine: every variable declared
            </span>
            <span className="line text-success-300">
              mine: contrast passes WCAG AA, light and dark, and high contrast
            </span>
          </code>
        </CodeFrame>
      </div>
    </div>
  );
}
