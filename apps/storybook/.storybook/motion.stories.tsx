import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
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

/** A computed duration such as `0.2s` or `120ms`, in milliseconds. */
function toMilliseconds(duration: string): number | undefined {
  const first = duration.split(",")[0]?.trim() ?? "";
  const amount = Number.parseFloat(first);
  if (Number.isNaN(amount)) return undefined;
  return first.endsWith("ms") ? amount : amount * 1000;
}

/* The real tokens run 100 to 400ms, over before the eye follows; demos play ten
   times slower, kept between one and three seconds. Inline, so the reduced-motion
   rule's !important still wins. */
function slowed(duration: string): string | undefined {
  const milliseconds = toMilliseconds(duration);
  if (milliseconds === undefined) return undefined;
  return `${Math.min(3000, Math.max(1000, milliseconds * 10))}ms`;
}

const SLOWED_NOTE =
  "The demos play slowed down so the movement is visible; the real durations are listed beside them.";

function Duration({
  utility,
  token,
  use,
}: {
  utility: string;
  token: string;
  use: string;
}) {
  /* Read from a hidden probe, since the bar itself runs slowed. */
  const [ref, value] = useResolvedStyle<HTMLSpanElement>("transition-duration");
  return (
    <div className="grid grid-cols-[9rem_1fr] items-center gap-4 border-b border-border py-3 text-sm">
      <div className="flex flex-col font-mono text-xs text-subtle">
        <span className="text-text">{utility}</span>
        <span>
          {token} · {value}
        </span>
        <span ref={ref} className={`${utility} hidden`} />
      </div>
      <div className="flex items-center gap-4">
        <div
          className="h-8 w-24 rounded-md bg-accent-soft transition-[width,background-color] hover:w-48 hover:bg-accent"
          style={{ transitionDuration: slowed(value) }}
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

function Entrance({ utility, run }: { utility: string; run: number }) {
  /* Read from a hidden probe, since the demo itself runs slowed. */
  const [ref, value] = useResolvedStyle<HTMLSpanElement>("animation-duration");
  const duration = slowed(value);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
        {/* Mounted once the real duration is known, so the first run is slowed too. */}
        {duration && (
          <div
            key={run}
            data-testid={utility}
            className={`${utility} size-12 rounded-md bg-accent`}
            style={{ animationDuration: duration }}
          />
        )}
      </div>
      <span ref={ref} className={`${utility} hidden`} />
      <div className="text-xs leading-snug">
        <div className="font-mono text-text">{utility}</div>
        <div className="font-mono text-subtle">{value}</div>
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
          <Entrance key={utility} utility={utility} run={run} />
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
        description={`How long transitions take. There is one base duration; fast and slow are set from it. Hover a bar to feel each one. ${SLOWED_NOTE}`}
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
        description={`How overlays and toasts appear. Each has a matching exit (animate-fade-out, animate-scale-out). base.css turns them off when the reader has asked their system for reduced motion. ${SLOWED_NOTE}`}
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

/** Each demo runs slower than its token, slowly enough to see, while its label keeps the token's real speed. */
export const LayoutDemosRunSlowly: Story = {
  ...Animations,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const utility of ENTRANCES) {
      const demo = await canvas.findByTestId(utility);
      const real = toMilliseconds(
        canvas.getByText(utility).nextSibling?.textContent ?? "",
      );
      const shown = toMilliseconds(getComputedStyle(demo).animationDuration);
      /* The label keeps the token's real speed; only the demo is slowed. */
      await expect(real).toBeLessThan(1000);
      await expect(shown).toBeGreaterThanOrEqual(1000);
      await expect(shown).toBeLessThanOrEqual(3000);
      await expect(shown).not.toBe(real);
    }
  },
};
