"use client";

import { useRef, useState } from "react";
import { Tabs } from "@/ui/components/tabs";
import { useInView, useReducedMotion, useSequence } from "@/lib/hooks";
import { SectionHeading } from "./SectionHeading";

interface Demo {
  value: string;
  command: string;
  lines: {
    text: string;
    tone?: "quiet" | "ok" | "answer" | "removed" | "hunk";
  }[];
}

/* What the CLI prints, line for line, for each command. */
const DEMOS: Demo[] = [
  {
    value: "init",
    command: "npx adire init",
    lines: [
      { text: "Which theme? " },
      { text: "Create:" },
      { text: "  src/app/adire/index.css", tone: "quiet" },
      { text: "  src/app/adire/themes/default.css", tone: "quiet" },
      { text: "  adire.json", tone: "quiet" },
      { text: "Change:" },
      { text: "  src/app/globals.css", tone: "quiet" },
      { text: "  src/app/layout.tsx", tone: "quiet" },
      { text: "Make these changes? " },
      { text: "Adire is set up with the default theme.", tone: "ok" },
    ],
  },
  {
    value: "add",
    command: "npx adire add button",
    lines: [
      { text: "Create:" },
      { text: "  src/ui/base/button.tsx", tone: "quiet" },
      { text: "  src/ui/base/link.tsx", tone: "quiet" },
      { text: "  src/ui/base/spinner.tsx", tone: "quiet" },
      { text: "  src/lib/utils/cn.ts", tone: "quiet" },
      { text: "  src/lib/utils/scales.ts", tone: "quiet" },
      { text: "Install: clsx, tailwind-merge" },
      { text: "Make these changes? " },
      { text: "Added button, with 4 items it needs.", tone: "ok" },
    ],
  },
  {
    value: "diff",
    command: "npx adire diff button",
    lines: [
      { text: "--- src/ui/base/button.tsx (yours)", tone: "quiet" },
      { text: "+++ src/ui/base/button.tsx (Adire's)", tone: "quiet" },
      { text: "@@ -44,3 +44,3 @@", tone: "hunk" },
      { text: "   solid: {" },
      {
        text: '-    primary: "bg-accent shadow-2 uppercase",',
        tone: "removed",
      },
      { text: '+    primary: "bg-accent shadow-cta",', tone: "ok" },
    ],
  },
  {
    value: "theme",
    command: "npx adire theme my-theme",
    lines: [
      { text: "Change:" },
      { text: "  src/app/adire/index.css", tone: "quiet" },
      { text: "Make these changes? " },
      { text: "The active theme is now my-theme.", tone: "ok" },
    ],
  },
  {
    value: "check",
    command: "npx adire check",
    lines: [
      { text: "mine: every variable declared", tone: "ok" },
      {
        text: "mine: contrast passes WCAG AA, light and dark, and high contrast (7:1 text, 4.5:1 controls)",
        tone: "ok",
      },
    ],
  },
];

const TONE = {
  quiet: "text-base-400",
  ok: "text-success-300",
  answer: "text-primary-300",
  removed: "text-danger-300",
  hunk: "text-primary-300",
};

/* The prompt lines end in the answer the reader would type. */
const ANSWERS: Record<string, string> = {
  "Which theme? ": "default",
  "Make these changes? ": "yes",
};

/* The command types itself in, then the answer prints line by line: under the five
   seconds WCAG 2.2.2 allows motion without a pause, and replayed on each tab. */
const TYPE_MS = 55;
const LINE_MS = 160;

/** One command's run: typed when it comes into view, then answered. */
function CliDemo({ demo }: { demo: Demo }) {
  const ref = useRef<HTMLDivElement>(null);
  const isReduced = useReducedMotion();
  const isInView = useInView(ref, { threshold: 0.5, once: true });
  // Characters typed, then lines printed, as one count.
  const total = demo.command.length + demo.lines.length;
  const { step } = useSequence({
    length: total + 1,
    delay: (index) => (index < demo.command.length ? TYPE_MS : LINE_MS),
    running: isInView && !isReduced,
  });

  const shown = isReduced ? total : step;
  const typed = demo.command.slice(0, shown);
  const printed = Math.max(0, shown - demo.command.length);
  return (
    <div ref={ref} className="grid md:grid-cols-2">
      <div className="border-b border-base-800 p-6 md:border-e md:border-b-0">
        <p className="mb-4 text-xs text-base-400">You run</p>
        <p className="font-mono text-sm">
          <span className="text-base-400">$</span>{" "}
          {/* Screen readers get the whole command at once, not each letter. */}
          <span className="sr-only">{demo.command}</span>
          <span aria-hidden="true" className="text-base-50">
            {typed}
            {shown < demo.command.length && (
              <span className="ms-px inline-block h-[1.1em] w-[0.5ch] translate-y-[0.15em] bg-base-300" />
            )}
          </span>
        </p>
      </div>
      <div className="h-80 overflow-hidden p-6">
        <p className="mb-4 text-xs text-base-400">Adire answers</p>
        <div className="font-mono text-xs leading-6">
          {demo.lines.slice(0, printed).map((line) => (
            <p
              key={line.text}
              className={`animate-slide-up whitespace-pre-wrap ${line.tone ? TONE[line.tone] : "text-base-200"}`}
            >
              {line.text}
              {ANSWERS[line.text] && (
                <span className="text-primary-300">{ANSWERS[line.text]}</span>
              )}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The CLI's commands, each with what you type and what Adire answers. */
export function CliSection() {
  const [selected, setSelected] = useState(DEMOS[0]?.value ?? "");
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="setup">A CLI that does the</SectionHeading>
        <p className="text-lg text-muted">
          <code className="text-base">init</code> finds your framework, alias
          and package manager, adds Tailwind CSS v4 where it&apos;s missing,
          wires a monorepo&apos;s shared UI package and stops dark mode
          flashing. It asks before it writes anything.
        </p>
      </div>
      {/* A dark-mode island, so the tabs take dark tokens on the dark panel. */}
      <div
        data-mode="dark"
        className="mt-14 overflow-hidden rounded-2xl bg-base-950 text-base-200 shadow-4"
      >
        <Tabs
          label="Command"
          value={selected}
          onValueChange={setSelected}
          size="xs"
          listClassName="gap-1 border-base-800 px-3 pt-3"
          className="[&_[role=tab]]:mb-0 [&_[role=tab]]:border-b-0 [&_[role=tab]]:px-3.5 [&_[role=tab]]:py-2 [&_[role=tab]]:font-mono [&_[role=tab]]:font-normal [&_[role=tab]]:text-base-400 [&_[role=tab][aria-selected=true]]:bg-base-900 [&_[role=tab][aria-selected=true]]:text-base-50 [&>[data-slot=tabs-panel]]:p-0"
          items={DEMOS.map((demo) => ({
            value: demo.value,
            label: demo.value,
            content: selected === demo.value ? <CliDemo demo={demo} /> : null,
          }))}
        />
      </div>
    </section>
  );
}
