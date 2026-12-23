"use client";

import type { ReactNode } from "react";
import { Input } from "@/ui/base/input";
import { Select, type SelectOption } from "@/ui/components/select";
import {
  cn,
  COLORS,
  FONTS,
  GRAYS,
  GRAY_SWATCHES,
  PRESET_SWATCHES,
  SLIDERS,
  type Preset,
  type PresetBaseColor,
  type PresetColor,
  type PresetFont,
  type SliderName,
} from "@/lib/utils";
import type { LockName } from "@/lib/types";
import { Slider } from "@/ui/components/Slider";
import { LockButton } from "./LockButton";
import { Label } from "@/ui/base/label";

/* Listed as AGENTS.md orders the styles: Balanced, then each opposite pair. */
const STYLE_OPTIONS = [
  { label: "The middle", options: [{ value: "balanced", label: "Balanced" }] },
  {
    label: "Spacing",
    options: [
      { value: "compact", label: "Compact" },
      { value: "roomy", label: "Roomy" },
    ],
  },
  {
    label: "Corners",
    options: [
      { value: "sharp", label: "Sharp" },
      { value: "soft", label: "Soft" },
    ],
  },
  {
    label: "Presence",
    options: [
      { value: "plain", label: "Plain" },
      { value: "bold", label: "Bold" },
    ],
  },
  {
    label: "Pace",
    options: [
      { value: "crisp", label: "Crisp" },
      { value: "calm", label: "Calm" },
    ],
  },
];

const FONT_LABELS: Record<string, string> = {
  system: "System",
  "clean-sans": "Clean sans",
  "humanist-sans": "Humanist sans",
  "geometric-sans": "Geometric sans",
  "rounded-sans": "Rounded sans",
  serif: "Serif",
  "old-style-serif": "Old-style serif",
  "slab-serif": "Slab serif",
};

const SLIDER_GROUPS: {
  title: string;
  sliders: { name: SliderName; label: string; unit: string }[];
}[] = [
  {
    title: "Type",
    sliders: [
      { name: "size", label: "Base size", unit: "px" },
      { name: "ratio", label: "Type ratio", unit: "" },
    ],
  },
  {
    title: "Shape and space",
    sliders: [
      { name: "radius", label: "Corner radius", unit: "rem" },
      { name: "density", label: "Density", unit: "rem" },
    ],
  },
  {
    title: "Depth",
    sliders: [
      { name: "shadowY", label: "Shadow distance", unit: "px" },
      { name: "shadowBlur", label: "Shadow blur", unit: "px" },
      { name: "shadowStrength", label: "Shadow strength", unit: "%" },
    ],
  },
  {
    title: "Motion",
    sliders: [{ name: "speed", label: "Speed", unit: "ms" }],
  },
];

/* A control's width in the phone strip; from md up the column sets it. */
const ITEM = "max-md:w-38 max-md:shrink-0";

const title = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const HEX = /^#[0-9a-f]{6}$/i;

function Swatch({ color }: { color: string | null }) {
  return (
    <span
      aria-hidden="true"
      className={
        color
          ? /* A border, not a ring: the select's value clips anything drawn outside the dot. */
            "size-3 shrink-0 rounded-full border border-border-strong"
          : "size-3 shrink-0 rounded-full border border-dashed border-border-strong"
      }
      style={color ? { background: color } : undefined}
    />
  );
}

/* The option's color beside its name, in the list and in the closed field alike. */
function SwatchLabel({
  color,
  children,
}: {
  color: string | null;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-2">
      <Swatch color={color} />
      {children}
    </span>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-2xs font-semibold tracking-[0.08em] text-subtle uppercase max-md:sr-only">
      {children}
    </h2>
  );
}

export interface BuilderControlsProps {
  preset: Preset;
  locks: ReadonlySet<LockName>;
  onChange: (next: Partial<Preset>) => void;
  onStyle: (style: Preset["style"]) => void;
  onToggleLock: (name: LockName) => void;
}

/** Every input of a preset, each with a lock Shuffle respects. */
export function BuilderControls({
  preset,
  locks,
  onChange,
  onStyle,
  onToggleLock,
}: BuilderControlsProps) {
  /* The lock sits beside the field's label, not in it, so it stays out of the field's name. */
  const withLock = (
    text: string,
    lock: LockName,
    field: ReactNode,
    className?: string,
  ) => (
    <div className={cn("relative", className)}>
      {field}
      <div className="absolute end-0 -top-1.5">
        <LockButton
          name={text}
          isLocked={locks.has(lock)}
          onToggle={() => onToggleLock(lock)}
        />
      </div>
    </div>
  );

  const colorField = (
    family: "primary" | "secondary" | "base",
    label: string,
    value: PresetColor | PresetBaseColor | null,
  ) => {
    const names: readonly string[] = family === "base" ? GRAYS : COLORS;
    const swatches = family === "base" ? GRAY_SWATCHES : PRESET_SWATCHES;
    const current =
      value === null ? "none" : "hex" in value ? "custom" : value.tailwind;
    const hex = value && "hex" in value ? value.hex : null;
    const options: SelectOption[] = [
      ...(family === "secondary"
        ? [
            {
              value: "none",
              label: <SwatchLabel color={null}>None, uses Base</SwatchLabel>,
            },
          ]
        : []),
      {
        value: "custom",
        label: <SwatchLabel color={hex}>Custom</SwatchLabel>,
      },
      ...names.map((name) => ({
        value: name,
        label: (
          <SwatchLabel color={swatches[name] ?? null}>
            {title(name)}
          </SwatchLabel>
        ),
      })),
    ];
    return (
      <div className={cn("flex flex-col gap-1.5", ITEM)}>
        {withLock(
          label,
          family,
          <Select
            label={label}
            size="sm"
            options={options}
            value={current}
            onValueChange={(next) => {
              if (next === "none") onChange({ secondary: null });
              else if (next === "custom")
                /* Custom starts from the color it replaces, not an unrelated hex. */
                onChange({
                  [family]: {
                    hex:
                      hex ??
                      (value && "tailwind" in value
                        ? swatches[value.tailwind]
                        : undefined) ??
                      "#0092b8",
                  },
                });
              else
                onChange({ [family]: { tailwind: next } } as Partial<Preset>);
            }}
          />,
        )}
        {hex !== null && (
          <div className="flex items-center gap-2">
            <Label className="relative mb-0 size-8 shrink-0 cursor-pointer overflow-hidden rounded-md ring-1 ring-border-strong">
              <span className="sr-only">{label} color</span>
              <input
                type="color"
                value={hex}
                onChange={(event) =>
                  onChange({
                    [family]: { hex: event.currentTarget.value.toLowerCase() },
                  })
                }
                className="absolute -inset-2 size-[calc(100%+1rem)] cursor-pointer border-0 p-0"
              />
            </Label>
            <div className="min-w-0 flex-1">
              <Input
                aria-label={`${label} color, as a hex code`}
                size="sm"
                spellCheck={false}
                defaultValue={hex}
                key={hex}
                start={<Swatch color={hex} />}
                onChange={(event) => {
                  const typed = event.currentTarget.value.trim();
                  if (HEX.test(typed))
                    onChange({ [family]: { hex: typed.toLowerCase() } });
                }}
                className="font-mono"
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  const fontField = (
    key: "headingFont" | "bodyFont",
    label: string,
    font: PresetFont,
  ) => (
    <div className={cn("flex flex-col gap-1.5", ITEM)}>
      {withLock(
        label,
        key,
        <Select
          label={label}
          size="sm"
          options={[
            ...FONTS.map((stack) => ({
              value: stack,
              label: FONT_LABELS[stack] ?? stack,
            })),
            { value: "custom", label: "Custom" },
          ]}
          value={"custom" in font ? "custom" : font.stack}
          onValueChange={(next) =>
            onChange({
              [key]:
                next === "custom"
                  ? { custom: "custom" in font ? font.custom : "Inter" }
                  : { stack: next },
            } as Partial<Preset>)
          }
        />,
      )}
      {"custom" in font && (
        <Input
          aria-label={`${label} name`}
          size="sm"
          placeholder="Font name, such as Inter"
          defaultValue={font.custom}
          onChange={(event) => {
            const name = event.currentTarget.value.trim();
            if (name) onChange({ [key]: { custom: name } } as Partial<Preset>);
          }}
        />
      )}
    </div>
  );

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      /* Browsers can leave a partly shown field where it is on Tab, so the phone strip brings it
         fully in; from md up nothing overflows sideways and this does nothing. */
      onFocus={(event) => {
        if (event.target.closest("[popover]")) return;
        const strip = event.currentTarget.getBoundingClientRect();
        const field = event.target.getBoundingClientRect();
        if (field.left < strip.left)
          event.currentTarget.scrollLeft -= strip.left - field.left + 16;
        else if (field.right > strip.right)
          event.currentTarget.scrollLeft += field.right - strip.right + 16;
      }}
      className="flex flex-col gap-7 p-5 text-sm max-md:flex-row max-md:items-start max-md:gap-3 max-md:overflow-x-auto max-md:px-4 max-md:py-3"
    >
      {/* On phones the sections flatten into one sideways row of fixed-width items. */}
      <section className="flex flex-col gap-4 max-md:contents">
        <Heading>Style and colors</Heading>
        {withLock(
          "Style",
          "style",
          <Select
            label="Style"
            size="sm"
            options={STYLE_OPTIONS}
            value={preset.style}
            onValueChange={(next) => onStyle(next as Preset["style"])}
          />,
          ITEM,
        )}
        {colorField("primary", "Primary", preset.primary)}
        {colorField("secondary", "Secondary (optional)", preset.secondary)}
        {colorField("base", "Base", preset.base)}
      </section>
      {SLIDER_GROUPS.map((group) => (
        <section
          key={group.title}
          className="flex flex-col gap-4 border-t border-border pt-6 max-md:contents"
        >
          <Heading>{group.title}</Heading>
          {group.title === "Type" && (
            <>
              {fontField("headingFont", "Heading font", preset.headingFont)}
              {fontField("bodyFont", "Body font", preset.bodyFont)}
            </>
          )}
          {group.sliders.map(({ name, label, unit }) => {
            const range = SLIDERS[name];
            const value = preset.sliders[name];
            return (
              <Slider
                key={name}
                id={`builder-${name}`}
                className={ITEM}
                label={label}
                min={range.min}
                max={range.max}
                step={range.step}
                value={value}
                formatValue={(current) => `${current}${unit}`}
                onValueChange={(next) =>
                  onChange({ sliders: { ...preset.sliders, [name]: next } })
                }
                end={
                  <LockButton
                    name={label}
                    isLocked={locks.has(name)}
                    onToggle={() => onToggleLock(name)}
                  />
                }
              />
            );
          })}
        </section>
      ))}
    </form>
  );
}
