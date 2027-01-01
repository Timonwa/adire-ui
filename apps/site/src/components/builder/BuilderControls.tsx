"use client";

import { useState, type ReactNode } from "react";
import { Input } from "@/ui/base/input";
import { Select, type SelectOption } from "@/ui/composites/select";
import {
  capitalize,
  cn,
  COLORS,
  FONTS,
  GRAYS,
  GRAY_SWATCHES,
  colorToHex,
  PRESET_SWATCHES,
  SLIDERS,
  type Preset,
  type PresetBaseColor,
  type PresetColor,
  type PresetFont,
  type SliderName,
} from "@/lib/utils";
import type { LockName } from "@/lib/types";
import { ColorPicker } from "@/ui/composites/color-picker";
import { Slider } from "@/ui/composites/slider";
import { LockButton } from "./LockButton";

/* Listed as AGENTS.md orders the styles: Balanced, then each opposite pair. */
const STYLE_OPTIONS = [
  {
    label: "In the middle",
    options: [{ value: "balanced", label: "Balanced" }],
  },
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

/* Holds what's typed, since the preset can't hold an empty or untrimmed name. */
function FontNameInput({
  label,
  name,
  onNameChange,
}: {
  label: string;
  name: string;
  onNameChange: (name: string) => void;
}) {
  const [text, setText] = useState(name);
  const [lastName, setLastName] = useState(name);
  /* Names typed here come back later through the address, and mustn't undo newer typing. */
  const [sent, setSent] = useState<string[]>([]);
  if (name !== lastName) {
    setLastName(name);
    const index = sent.indexOf(name);
    setSent(index === -1 ? [] : sent.slice(index + 1));
    /* Any other name is from Back or an opened preset. */
    if (index === -1) setText(name);
  }
  return (
    <Input
      aria-label={label}
      size="sm"
      placeholder="Font name, such as Inter"
      description="Load this font in your app. Themes don't load fonts."
      value={text}
      onChange={(event) => {
        setText(event.currentTarget.value);
        const next = event.currentTarget.value.trim();
        if (!next || next === (sent.at(-1) ?? name)) return;
        setSent([...sent, next]);
        onNameChange(next);
      }}
    />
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
              label: <SwatchLabel color={null}>None (uses Base)</SwatchLabel>,
            },
          ]
        : []),
      {
        value: "custom",
        label: <SwatchLabel color={hex}>Custom</SwatchLabel>,
      },
      ...names.map((color) => ({
        value: color,
        label: (
          <SwatchLabel color={swatches[color] ?? null}>
            {capitalize(color)}
          </SwatchLabel>
        ),
      })),
    ];
    return (
      <div
        className={cn(
          "flex flex-col gap-1.5",
          ITEM,
          /* The color picker is wider than the phone strip's fields. */
          hex !== null && "max-md:w-42",
        )}
      >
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
                      colorToHex(
                        (value && "tailwind" in value
                          ? swatches[value.tailwind]
                          : undefined) ?? "#0092b8",
                      ),
                  },
                });
              else
                onChange({ [family]: { tailwind: next } } as Partial<Preset>);
            }}
          />,
        )}
        {hex !== null && (
          <ColorPicker
            label={`${capitalize(family)} color`}
            size="sm"
            value={hex}
            onValueChange={(next) =>
              onChange({ [family]: { hex: next } } as Partial<Preset>)
            }
          />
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
        <FontNameInput
          label={`${label} name`}
          name={font.custom}
          onNameChange={(name) =>
            onChange({ [key]: { custom: name } } as Partial<Preset>)
          }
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
