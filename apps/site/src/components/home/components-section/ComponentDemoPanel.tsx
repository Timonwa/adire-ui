"use client";

import type { ReactNode } from "react";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/ui/components/segmented-control";
import { cn } from "@/lib/utils";

export interface ComponentDemoPanelProps {
  bar: ReactNode;
  children: ReactNode;
  stageClassName?: string;
  handles: string[];
  hears: ReactNode;
}

/** One component's demo: its control bar and stage, then what it handles and what a screen reader hears. */
export function ComponentDemoPanel({
  bar,
  children,
  stageClassName,
  handles,
  hears,
}: ComponentDemoPanelProps) {
  return (
    <div className="grid h-full lg:grid-cols-[1fr_16rem]">
      <div className="flex min-w-0 flex-col border-b border-border lg:border-e lg:border-b-0">
        <div className="flex h-12 shrink-0 items-center gap-2 overflow-x-auto border-b border-border px-5 text-xs">
          {bar}
        </div>
        {/* Scrolls rather than clips, so nothing focusable can sit out of reach at high zoom. */}
        <div
          className={cn(
            "h-80 overflow-auto bg-bg-subtle p-5 text-sm text-text",
            stageClassName,
          )}
        >
          {children}
        </div>
      </div>
      <div className="flex h-64 flex-col gap-5 p-5 text-sm lg:h-auto">
        <div>
          <p className="text-xs font-medium text-subtle">Handles</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-muted">
            {handles.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-auto rounded-lg bg-heading p-3 text-bg">
          <p className="text-xs opacity-70">Screen reader hears</p>
          <p className="mt-1 font-medium">{hears}</p>
        </div>
      </div>
    </div>
  );
}

/** Wraps spoken text in curly quotes, as the panel shows it. */
export const quote = (text: string) => `“${text}”`;

export interface DemoStateSwitchProps {
  label: string;
  name: string;
  options: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
}

/** The "State" row above a demo: Adire's SegmentedControl, as it draws by default. */
export function DemoStateSwitch({
  label,
  name,
  options,
  value,
  onValueChange,
}: DemoStateSwitchProps) {
  return (
    <>
      <span aria-hidden="true" className="text-subtle">
        State
      </span>
      <SegmentedControl
        label={label}
        hideLabel
        name={name}
        size="xs"
        tone="neutral"
        options={options}
        value={value}
        onValueChange={onValueChange}
      />
    </>
  );
}

/** The one-line instruction a demo without states shows in its bar. */
export function DemoHint({ children }: { children: ReactNode }) {
  return <span className="truncate text-subtle">{children}</span>;
}
