import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/ui/base/button";
import { Page, Section, useResolvedStyle } from "./foundation-shared";

const DURATIONS = [
  [
    "duration-fast",
    "--duration-fast",
    "Leaving: a menu closing, a toast going",
  ],
  ["duration-base", "--duration-base", "Most things: hover, focus, a toggle"],
  [
    "duration-slow",
    "--duration-slow",
    "Arriving with distance: a drawer, a slide",
  ],
] as const;

const EASINGS = [
  ["ease-out-expo", "Arrivals: fast in, settling"],
  ["ease-out-quint", "Larger arrivals: a panel sliding in"],
  ["ease-in-out-soft", "Ambient loops: the pulse gradient"],
  ["ease-spring", "A thumb travelling, a chip appearing"],
] as const;

const ENTRANCES = [
  "animate-fade-in",
  "animate-scale-in",
  "animate-slide-up",
  "animate-slide-down",
  "animate-slide-left",
  "animate-slide-right",
] as const;

const LOOPS = [
  ["animate-shimmer", "Skeletons, over a gradient wider than the box"],
  ["animate-pulse-gradient", "An ambient backdrop drifting"],
  ["animate-ripple", "Rings breathing behind a mark, staggered per ring"],
] as const;

function Duration({
  utility,
  token,
  use,
}: {
  utility: string;
  token: string;
  use: string;
}) {
  const [ref, value] = useResolvedStyle("transition-duration");
  return (
    <div className="grid grid-cols-[9rem_1fr] items-center gap-4 border-b border-border py-3 text-sm">
      <div className="flex flex-col font-mono text-xs text-subtle">
        <span className="text-text">{utility}</span>
        <span>
          {token} · {value}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div
          ref={ref}
          className={`${utility} group h-8 w-24 rounded-md bg-accent-soft transition-[width,background-color] hover:w-48 hover:bg-accent`}
        />
        <span className="text-muted">{use}</span>
      </div>
    </div>
  );
}

/* Draws the bezier: the token is `cubic-bezier(a, b, c, d)` in every theme. */
function Easing({ utility, use }: { utility: string; use: string }) {
  const [ref, value] = useResolvedStyle<SVGSVGElement>(
    "transition-timing-function",
  );
  const numbers = value.match(/[\d.]+/g)?.map(Number) ?? [];
  const [a = 0, b = 0, c = 1, d = 1] = numbers;
  const path = `M0,100 C${a * 100},${(1 - b) * 100} ${c * 100},${(1 - d) * 100} 100,0`;
  return (
    <div className="flex flex-col gap-2">
      <svg
        ref={ref}
        viewBox="-4 -4 108 108"
        aria-hidden="true"
        className={`${utility} size-32 rounded-md border border-border bg-surface`}
      >
        <path d="M0,100 L100,0" className="stroke-border" strokeWidth="1" />
        <path
          d={path}
          fill="none"
          className="stroke-accent"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="text-xs leading-snug">
        <div className="font-mono text-text">{utility}</div>
        <div className="font-mono text-subtle">{value}</div>
        <div className="text-muted">{use}</div>
      </div>
    </div>
  );
}

function Entrances() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRun((n) => n + 1)}
        >
          Replay
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {ENTRANCES.map((utility) => (
          <div key={utility} className="flex flex-col gap-2">
            <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
              <div
                key={run}
                className={`${utility} size-12 rounded-md bg-accent`}
              />
            </div>
            <span className="font-mono text-xs text-text">{utility}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/Motion",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three durations from one clock, and the four curves movement follows. */
export const DurationsAndEasing: Story = {
  render: () => (
    <Page>
      <Section
        title="Durations"
        description="How long transitions take. There is one base duration; fast and slow are set from it. Hover a bar to feel each one."
      >
        <div className="flex flex-col">
          {DURATIONS.map(([utility, token, use]) => (
            <Duration key={token} utility={utility} token={token} use={use} />
          ))}
        </div>
      </Section>
      <Section
        title="Easing"
        description="The speed curves movement follows. Every transition and animation in the library uses one of these four, so the theme decides how movement feels as well as how long it takes."
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {EASINGS.map(([utility, use]) => (
            <Easing key={utility} utility={utility} use={use} />
          ))}
        </div>
      </Section>
    </Page>
  ),
};

/** The shared keyframes as utilities; entrances run once, loops run until removed. */
export const Animations: Story = {
  render: () => (
    <Page>
      <Section
        title="Entrances and exits"
        description="How overlays and toasts appear. Each has a matching exit (animate-fade-out, animate-scale-out). base.css turns them off when the reader has asked their system for reduced motion."
      >
        <Entrances />
      </Section>
      <Section
        title="Loops"
        description="Animations that keep going until the element leaves."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {LOOPS.map(([utility, use]) => (
            <div key={utility} className="flex flex-col gap-2">
              <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                {utility === "animate-shimmer" ? (
                  <div className="skeleton h-4 w-3/4 rounded-full" />
                ) : utility === "animate-ripple" ? (
                  <div className="relative flex size-10 items-center justify-center">
                    {[0, 1, 2].map((ring) => (
                      <span
                        key={ring}
                        className="absolute animate-ripple rounded-full border border-accent"
                        style={{
                          inset: `${ring * -0.5}rem`,
                          animationDelay: `${ring * 0.4}s`,
                        }}
                      />
                    ))}
                    <span className="size-3 rounded-full bg-accent" />
                  </div>
                ) : (
                  <div className="ambient-gradient size-full" />
                )}
              </div>
              <div className="text-xs leading-snug">
                <div className="font-mono text-text">{utility}</div>
                <div className="text-muted">{use}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
};
