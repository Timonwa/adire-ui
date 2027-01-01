"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { Button, type ButtonTone, type ButtonVariant } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import { SegmentedControl } from "@/ui/composites/segmented-control";
import { CodeFrame } from "@/ui/blocks/CodePanel";

const VARIANTS = [
  "solid",
  "soft",
  "outline",
  "ghost",
] as const satisfies readonly ButtonVariant[];
const TONES = [
  "primary",
  "neutral",
  "danger",
] as const satisfies readonly ButtonTone[];
const SIZES = ["sm", "md", "lg"] as const;

type Size = (typeof SIZES)[number];

interface State {
  label: string;
  variant: ButtonVariant;
  tone: ButtonTone;
  size: Size;
  loading: boolean;
  disabled: boolean;
}

const START: State = {
  label: "Save order",
  variant: "solid",
  tone: "primary",
  size: "md",
  loading: false,
  disabled: false,
};

const pick = <T extends string>(options: readonly T[], value: string) =>
  options.find((option) => option === value);

/** The hero's live Button: Adire UI's own, with a few of its props to change. */
export function HeroPlayground() {
  const [state, setState] = useState<State>(START);
  const label = state.label || START.label;
  const code = `<Button variant="${state.variant}" size="${state.size}" tone="${state.tone}"${state.loading ? " loading" : ""}${state.disabled ? " disabled" : ""} start={<Save />}>${label}</Button>`;
  const set = (next: Partial<State>) =>
    setState((current) => ({ ...current, ...next }));
  const options = (values: readonly string[]) =>
    values.map((value) => ({ value, label: value }));

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border bg-surface-raised text-start shadow-4 md:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 text-sm">
          <span className="font-medium text-heading">Button</span>
          <span className="flex items-center gap-3">
            <span className="text-xs text-subtle">
              Change a setting to see the button and its code follow
            </span>
            <Button
              variant="ghost"
              tone="neutral"
              size="xs"
              start={<RotateCcw />}
              onClick={() => setState(START)}
            >
              Reset
            </Button>
          </span>
        </div>
        <div className="flex min-h-64 flex-1 items-center justify-center p-6">
          <Button
            variant={state.variant}
            tone={state.tone}
            size={state.size}
            loading={state.loading}
            disabled={state.disabled}
            start={<Save />}
          >
            {label}
          </Button>
        </div>
        {/* Colored by hand in the code colors: one fixed shape, so the page loads no highlighter. */}
        <CodeFrame
          copyText={code}
          frameClassName="rounded-none border-0 border-t bg-bg-inset"
          className="text-(--code-foreground)"
        >
          <span className="text-(--code-token-punctuation)">&lt;</span>
          <span className="text-(--code-token-constant)">Button</span>
          {` variant=`}
          <span className="text-(--code-token-string)">
            &quot;{state.variant}&quot;
          </span>
          {` size=`}
          <span className="text-(--code-token-string)">
            &quot;{state.size}&quot;
          </span>
          {` tone=`}
          <span className="text-(--code-token-string)">
            &quot;{state.tone}&quot;
          </span>
          {state.loading && " loading"}
          {state.disabled && " disabled"}
          {" start="}
          <span className="text-(--code-token-punctuation)">{"{<"}</span>
          <span className="text-(--code-token-constant)">Save</span>
          <span className="text-(--code-token-punctuation)">{" />}>"}</span>
          {label}
          <span className="text-(--code-token-punctuation)">&lt;/</span>
          <span className="text-(--code-token-constant)">Button</span>
          <span className="text-(--code-token-punctuation)">&gt;</span>
        </CodeFrame>
      </div>
      <div className="flex flex-col gap-5 border-t border-border p-5 md:border-t-0 md:border-s">
        <Input
          label="Label"
          size="sm"
          value={state.label}
          onChange={(event) => set({ label: event.currentTarget.value })}
        />
        <SegmentedControl
          label="Variant"
          name="hero-variant"
          size="xs"
          fullWidth
          value={state.variant}
          onValueChange={(value) => {
            const variant = pick(VARIANTS, value);
            if (variant) set({ variant });
          }}
          options={options(VARIANTS)}
        />
        <SegmentedControl
          label="Tone"
          name="hero-tone"
          size="xs"
          fullWidth
          value={state.tone}
          onValueChange={(value) => {
            const tone = pick(TONES, value);
            if (tone) set({ tone });
          }}
          options={options(TONES)}
        />
        <SegmentedControl
          label="Size"
          name="hero-size"
          size="xs"
          fullWidth
          value={state.size}
          onValueChange={(value) => {
            const size = pick(SIZES, value);
            if (size) set({ size });
          }}
          options={options(SIZES)}
        />
        <div className="flex flex-col gap-2.5 border-t border-border pt-4">
          <Switch
            label="Loading"
            size="sm"
            labelPlacement="start"
            checked={state.loading}
            onChange={(event) => set({ loading: event.currentTarget.checked })}
          />
          <Switch
            label="Disabled"
            size="sm"
            labelPlacement="start"
            checked={state.disabled}
            onChange={(event) => set({ disabled: event.currentTarget.checked })}
          />
        </div>
      </div>
    </div>
  );
}
