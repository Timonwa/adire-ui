"use client";

import {
  useId,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Label } from "@/ui/base/label";
import { cn } from "@/lib/utils";

export interface SliderProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
> {
  label: ReactNode;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  formatValue?: (value: number) => ReactNode;
  end?: ReactNode;
}

/**
 * One value on a track: a native range input under its label and current value, filled up to
 * the thumb by Adire's range style. The site's own until Adire takes it in.
 */
export function Slider({
  label,
  value,
  onValueChange,
  min,
  max,
  step = 1,
  formatValue = String,
  end,
  id: idProp,
  className,
  style,
  ...props
}: SliderProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div data-slot="slider" className={cn("flex flex-col gap-1.5", className)}>
      <span
        data-slot="slider-header"
        className="flex items-center justify-between gap-2 text-xs"
      >
        <Label
          htmlFor={id}
          size="xs"
          className="font-normal text-muted"
          data-slot="slider-label"
        >
          {label}
        </Label>
        <span className="flex items-center gap-1">
          <output
            htmlFor={id}
            data-slot="slider-value"
            className="font-mono text-text"
          >
            {formatValue(value)}
          </output>
          {end}
        </span>
      </span>
      <input
        {...props}
        id={id}
        type="range"
        data-slot="slider-input"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onValueChange(Number(event.currentTarget.value))}
        className="w-full"
        /* Adire's range style fills the track up to this percentage. */
        style={{ ...style, "--fill": `${fill}%` } as CSSProperties}
      />
    </div>
  );
}
