"use client";

import type { ReactNode } from "react";
import { List, ListItem } from "@/ui/base/list";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/ui/composites/segmented-control";
import { quote } from "@/components/demo/home/landing-demo.data";
import { PreviewStage } from "@/ui/blocks/PreviewStage";

export interface ComponentDemoPanelProps {
  bar: ReactNode;
  /** The demo's frame address (`getDemoUrl`) and name. */
  src: string;
  title: string;
  args?: Record<string, unknown>;
  onReport?: (report: Record<string, unknown>) => void;
  handles: string[];
  hears: string;
}

/** One component's demo: its control bar and framed stage, then what it handles and what a screen reader hears. */
export function ComponentDemoPanel({
  bar,
  src,
  title,
  args,
  onReport,
  handles,
  hears,
}: ComponentDemoPanelProps) {
  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-3 lg:grid-cols-[1fr_18rem]">
      <div className="flex min-w-0 flex-col border-b border-border lg:border-e lg:border-b-0">
        <div className="flex h-12 shrink-0 items-center gap-2 overflow-x-auto border-b border-border px-5 text-xs">
          {bar}
        </div>
        {/* The component in its frame, which scrolls rather than clips at high zoom;
            an overlay it opens stays inside. */}
        <PreviewStage
          src={src}
          title={title}
          args={args}
          onReport={onReport}
          className="h-88"
        />
      </div>
      <div className="flex min-h-64 flex-col gap-5 p-5 text-sm lg:min-h-0">
        <div>
          <p className="text-xs font-medium text-subtle">Handles</p>
          <List marker="none" size="sm" className="mt-2 text-muted">
            {handles.map((item) => (
              <ListItem key={item}>{item}</ListItem>
            ))}
          </List>
        </div>
        <div className="mt-auto rounded-lg bg-heading p-3 text-bg">
          <p className="text-xs opacity-70">Screen reader hears</p>
          <p className="mt-1 font-medium">{quote(hears)}</p>
        </div>
      </div>
    </div>
  );
}

export interface DemoStateSwitchProps {
  label: string;
  name: string;
  options: SegmentedControlOption[];
  value: string;
  onValueChange: (value: string) => void;
}

/** The "State" row above a demo: Adire UI's SegmentedControl, as it draws by default. */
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
        options={options}
        value={value}
        onValueChange={onValueChange}
      />
    </>
  );
}

/** The one-line instruction a demo without states shows in its bar. */
export function DemoHint({ children }: { children: ReactNode }) {
  return <span className="text-subtle">{children}</span>;
}
