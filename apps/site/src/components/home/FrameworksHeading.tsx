"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { useReducedMotion } from "@/lib/hooks";
import { RotatingWord } from "./RotatingWord";

const WORDS = [
  "Next.js",
  "Vite",
  "React Router",
  "TanStack Start",
  "Astro",
  "your monorepo",
] as const;

/** The frameworks heading, with the pause WCAG 2.2.2 asks of motion that keeps going. */
export function FrameworksHeading() {
  const [paused, setPaused] = useState(false);
  const isReduced = useReducedMotion();
  return (
    <div className="max-w-3xl text-4xl leading-[1.12] tracking-[-0.035em] text-balance lg:text-5xl">
      {/* Inline, so the pause button follows the period on whichever line the heading ends. */}
      <h2 className="inline text-4xl leading-[1.12] font-semibold tracking-[-0.035em] text-heading lg:text-5xl">
        Sets itself up in <RotatingWord words={WORDS} paused={paused} />.
      </h2>
      {!isReduced && (
        <IconButton
          label={paused ? "Play the animation" : "Pause the animation"}
          variant="ghost"
          tone="neutral"
          size="xs"
          onClick={() => setPaused((current) => !current)}
          className="ms-2 align-middle text-subtle"
        >
          {paused ? <Play /> : <Pause />}
        </IconButton>
      )}
    </div>
  );
}
