"use client";

import { useRef } from "react";
import { useInView, useReducedMotion, useSequence } from "@/lib/hooks";
import { VisuallyHidden } from "@/ui/base/visually-hidden";

/* Types each word in and back out, round and round, while the heading is on screen;
   paused or with reduced motion it rests on the last word. */
const TYPE_MS = 70;
const DELETE_MS = 35;
const HOLD_MS = 1100;

interface Frame {
  text: string;
  delay: number;
}

/** One full cycle: every word typed in, held, and deleted, each step with its delay. */
function buildFrames(words: readonly string[]): Frame[] {
  const frames: Frame[] = [];
  for (const word of words) {
    for (let length = 1; length <= word.length; length += 1) {
      frames.push({
        text: word.slice(0, length),
        delay: length === word.length ? HOLD_MS : TYPE_MS,
      });
    }
    for (let length = word.length - 1; length >= 0; length -= 1) {
      frames.push({ text: word.slice(0, length), delay: DELETE_MS });
    }
  }
  return frames;
}

export interface RotatingWordProps {
  words: readonly string[];
  paused?: boolean;
}

/** A heading's last word, typed through a few values on a loop. */
export function RotatingWord({ words, paused = false }: RotatingWordProps) {
  const finalWord = words.at(-1) ?? "";
  const frames = buildFrames(words);
  const ref = useRef<HTMLSpanElement>(null);
  const isReduced = useReducedMotion();
  const isSettled = paused || isReduced;
  const isInView = useInView(ref);
  const { step } = useSequence({
    length: frames.length,
    delay: (index) => frames[index]?.delay ?? HOLD_MS,
    running: isInView && !isSettled,
    loop: true,
  });

  const text = isSettled ? finalWord : (frames[step]?.text ?? "");
  return (
    <span
      ref={ref}
      className="inline-flex items-baseline rounded-lg bg-accent-soft px-2.5 whitespace-nowrap text-accent-text"
    >
      {/* Screen readers hear the settled sentence, not each letter on its way. */}
      <span aria-hidden="true">
        {/* A zero-width space keeps the pill's height while the word is empty. */}
        {text || "\u200B"}
        {!isSettled && (
          <span className="ms-0.5 inline-block h-[0.9em] w-[0.06em] translate-y-[0.1em] bg-current" />
        )}
      </span>
      <VisuallyHidden>{finalWord}</VisuallyHidden>
    </span>
  );
}
