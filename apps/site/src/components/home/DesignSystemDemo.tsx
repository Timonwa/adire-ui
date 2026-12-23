"use client";

import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/components/card";
import type { StyleSeeds } from "@/lib/types";
import { Slider } from "@/ui/components/Slider";

/* Balanced on its own row, then each opposite pair side by side after its caption. */
const PAIRS: [string, string, string][] = [
  ["Spacing", "compact", "roomy"],
  ["Corners", "sharp", "soft"],
  ["Presence", "plain", "bold"],
  ["Pace", "crisp", "calm"],
];

/* The theme derives its corner and shadow steps on :root, so a scope that changes the
   seeds restates the steps from them, as the theme file writes each one. */
function scopeStyle(seeds: StyleSeeds): CSSProperties {
  const radius = `${seeds.radius}rem`;
  const step = (factor: number) => `calc(${radius} * ${factor})`;
  const shadow = (y: number, blur: number, alpha: number) =>
    `0 calc(${seeds.depth}px * ${y}) calc(var(--depth-blur) * ${blur}) rgba(var(--shadow-hue), calc(var(--depth-alpha) * ${alpha}))`;
  return {
    "--radius": radius,
    "--radius-xs": step(0.33),
    "--radius-sm": step(0.5),
    "--radius-md": radius,
    "--radius-lg": step(1.33),
    "--radius-xl": step(1.67),
    "--density": `${seeds.density}rem`,
    "--depth-y": `${seeds.depth}px`,
    "--elevation-1": shadow(0.25, 0.25, 0.8),
    "--elevation-2": shadow(1, 1, 1),
    "--elevation-3": shadow(2.5, 2.67, 1.2),
  } as CSSProperties;
}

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
      id={`style-demo-${label}`}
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
      <div className="dot-field flex items-center justify-center bg-bg-subtle p-8">
        <div className="w-full max-w-sm" style={scopeStyle(seeds)}>
          <Card
            variant="outline"
            className="bg-surface-raised shadow-2 transition-all duration-base"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>New order</CardTitle>
                  <p className="text-sm text-muted">Indigo Studio</p>
                </div>
                <Badge tone="success" variant="soft" className="shrink-0">
                  Open
                </Badge>
              </div>
            </CardHeader>
            <CardBody className="flex flex-col gap-4">
              <Input label="Buyer" defaultValue="Tunde Okafor" size="md" />
              <Switch
                label="Text when ready"
                defaultChecked
                labelPlacement="start"
              />
            </CardBody>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="ghost" tone="neutral">
                Cancel
              </Button>
              <Button>Save order</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      <div className="flex flex-col border-t border-border lg:border-t-0 lg:border-s">
        <div className="border-b border-border px-5 py-3 font-mono text-xs text-muted">
          overrides.css
        </div>
        <pre className="flex-1 px-5 py-4 font-mono text-[0.8125rem] leading-7 text-text">
          <span className="text-subtle">
            {`/* Starts from the ${baseName.toLowerCase()} style */`}
          </span>
          {"\n\n:root {\n  --radius: "}
          <span className="text-accent-text">{radius}</span>
          {";\n  --density: "}
          <span className="text-accent-text">{density}</span>
          {";\n  --depth-y: "}
          <span className="text-accent-text">{depth}</span>
          {";\n}"}
        </pre>
        <div className="border-t border-base-800 bg-base-950 px-5 py-4 font-mono text-xs leading-6 text-base-300">
          <span className="text-base-400">$</span> npx adire check
          <span className="block text-success-300">
            mine: every variable declared
          </span>
          <span className="block text-success-300">
            mine: contrast passes WCAG AA, light and dark, and high contrast
          </span>
        </div>
      </div>
    </div>
  );
}
