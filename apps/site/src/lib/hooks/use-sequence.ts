import { useEffect, useState } from "react";

export interface UseSequenceOptions {
  length: number;
  delay: (step: number) => number;
  running: boolean;
  loop?: boolean;
}

/** Steps through 0 to length - 1 on a timer while running, from 0 each time it starts. */
export function useSequence({
  length,
  delay,
  running,
  loop = false,
}: UseSequenceOptions): { step: number; isDone: boolean } {
  const [step, setStep] = useState(0);
  const [wasRunning, setWasRunning] = useState(running);
  // Restarting is set during render rather than in an effect, so the first frame is already step 0.
  if (running !== wasRunning) {
    setWasRunning(running);
    if (running) setStep(0);
  }

  const isDone = !loop && step >= length - 1;
  const wait = delay(step);
  useEffect(() => {
    if (!running || isDone || length === 0) return;
    const timer = window.setTimeout(
      () => setStep((current) => (loop ? (current + 1) % length : current + 1)),
      wait,
    );
    return () => window.clearTimeout(timer);
  }, [running, isDone, length, loop, wait, step]);

  return { step, isDone };
}
