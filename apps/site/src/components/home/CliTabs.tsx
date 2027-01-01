"use client";

import { useRef, useState } from "react";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import { Tabs } from "@/ui/composites/tabs";
import { CodeSurface } from "@/ui/blocks/CodePanel";
import { useInView, useReducedMotion, useSequence } from "@/lib/hooks";

interface Demo {
  value: string;
  command: string;
  lines: {
    text: string;
    tone?: "quiet" | "ok" | "removed" | "hunk";
  }[];
}

/* What the CLI prints for each command; init lists more files than fit, so an ellipsis stands for them. */
const DEMOS: Demo[] = [
  {
    value: "init",
    command: "npx adire-ui init",
    lines: [
      { text: "Create:" },
      { text: "  src/app/adire-ui/index.css", tone: "quiet" },
      { text: "  src/app/adire-ui/themes/default.css", tone: "quiet" },
      { text: "  …", tone: "quiet" },
      { text: "  adire-ui.json", tone: "quiet" },
      { text: "Change:" },
      { text: "  src/app/globals.css", tone: "quiet" },
      { text: "  src/app/layout.tsx", tone: "quiet" },
      { text: "Make these changes? " },
      { text: "Adire UI is set up with the default theme.", tone: "ok" },
    ],
  },
  {
    value: "add",
    command: "npx adire-ui add button",
    lines: [
      { text: "Create:" },
      { text: "  src/lib/utils/cn.ts", tone: "quiet" },
      { text: "  src/lib/utils/scales.ts", tone: "quiet" },
      { text: "  src/lib/utils/button-classes.ts", tone: "quiet" },
      { text: "  src/ui/base/link.tsx", tone: "quiet" },
      { text: "  src/ui/base/spinner.tsx", tone: "quiet" },
      { text: "  src/ui/base/button.tsx", tone: "quiet" },
      { text: "Change:" },
      { text: "  adire-ui.json", tone: "quiet" },
      { text: "Install: clsx, tailwind-merge" },
      { text: "Make these changes? " },
      { text: "Added button, with 5 items it needs.", tone: "ok" },
    ],
  },
  {
    value: "update",
    command: "npx adire-ui update button",
    lines: [
      { text: "Change:" },
      { text: "  adire-ui.json", tone: "quiet" },
      { text: "Merge Adire UI's changes into your edits:" },
      { text: "  src/ui/base/button.tsx", tone: "quiet" },
      { text: "Make these changes? " },
      { text: "Updated to Adire UI 0.2.0.", tone: "ok" },
    ],
  },
  {
    value: "diff",
    command: "npx adire-ui diff button",
    lines: [
      { text: "--- src/ui/base/button.tsx (yours)", tone: "quiet" },
      { text: "+++ src/ui/base/button.tsx (Adire UI's)", tone: "quiet" },
      { text: "@@ -99,7 +99,7 @@", tone: "hunk" },
      { text: "   const {" },
      { text: '-    variant = "soft",', tone: "removed" },
      { text: '+    variant = "solid",', tone: "ok" },
      { text: '     tone = containerTone ?? "primary",' },
    ],
  },
  {
    value: "theme",
    command: "npx adire-ui theme mine",
    lines: [
      { text: "Change:" },
      { text: "  src/app/adire-ui/index.css", tone: "quiet" },
      { text: "  adire-ui.json", tone: "quiet" },
      { text: "Make these changes? " },
      { text: "The active theme is now mine.", tone: "ok" },
    ],
  },
  {
    value: "theme check",
    command: "npx adire-ui theme check",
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
          <VisuallyHidden>{demo.command}</VisuallyHidden>
          <span aria-hidden="true" className="text-base-50">
            {typed}
            {shown < demo.command.length && (
              <span className="ms-px inline-block h-[1.1em] w-[0.5ch] translate-y-[0.15em] bg-base-300" />
            )}
          </span>
        </p>
      </div>
      <div className="h-96 overflow-hidden p-6">
        <p className="mb-4 text-xs text-base-400">Adire UI answers</p>
        <div className="font-mono text-xs">
          {demo.lines.slice(0, printed).map((line) => (
            <p
              key={line.text}
              className={`animate-slide-up whitespace-pre-wrap ${line.tone ? TONE[line.tone] : "text-base-200"}`}
            >
              {line.text}
              {ANSWERS[line.text] && (
                <span className={TONE.answer}>{ANSWERS[line.text]}</span>
              )}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The CLI's commands, each with what you type and what Adire UI answers. */
export function CliTabs() {
  const [selected, setSelected] = useState(DEMOS[0]?.value ?? "");
  return (
    <CodeSurface
      tone="dark"
      bare
      className="mt-14 rounded-2xl text-base-200 shadow-4"
    >
      <Tabs
        label="Command"
        value={selected}
        onValueChange={setSelected}
        size="xs"
        listClassName="px-3 pt-3"
        items={DEMOS.map((demo) => ({
          value: demo.value,
          label: demo.value,
          content: selected === demo.value ? <CliDemo demo={demo} /> : null,
        }))}
      />
    </CodeSurface>
  );
}
