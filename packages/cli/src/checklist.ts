import {
  clearScreenDown,
  cursorTo,
  emitKeypressEvents,
  moveCursor,
} from "node:readline";
import type { Choice } from "./prompt.js";

/** A list where several choices can be picked, as the terminal shows it: which row is current and what's picked. */
export interface Checklist<T> {
  question: string;
  choices: Choice<T>[];
  current: number;
  picked: ReadonlySet<number>;
}

export type ChecklistKey =
  "up" | "down" | "pageup" | "pagedown" | "home" | "end" | "space" | "all";

const PAGE = 10;

/** The list after a key: movement wraps at the ends, `all` clears a list that's fully picked. */
export function pressKey<T>(
  list: Checklist<T>,
  key: ChecklistKey,
): Checklist<T> {
  const { current, picked, choices } = list;
  const last = choices.length - 1;
  switch (key) {
    case "up":
      return { ...list, current: current === 0 ? last : current - 1 };
    case "down":
      return { ...list, current: current === last ? 0 : current + 1 };
    case "pageup":
      return { ...list, current: Math.max(0, current - PAGE) };
    case "pagedown":
      return { ...list, current: Math.min(last, current + PAGE) };
    case "home":
      return { ...list, current: 0 };
    case "end":
      return { ...list, current: last };
    case "space": {
      const next = new Set(picked);
      if (!next.delete(current)) next.add(current);
      return { ...list, picked: next };
    }
    case "all":
      return {
        ...list,
        picked:
          picked.size === choices.length ? new Set() : new Set(choices.keys()),
      };
  }
}

const cut = (line: string, columns: number) =>
  line.length > columns ? `${line.slice(0, columns - 1)}…` : line;

/** The list as lines that fit the terminal, with the rows around the current one when it's longer. */
export function renderChecklist<T>(
  { question, choices, current, picked }: Checklist<T>,
  { rows, columns }: { rows: number; columns: number },
): string[] {
  /* The question, the keys and a line of room, so the terminal never scrolls what's redrawn. */
  const visible = Math.max(1, Math.min(choices.length, rows - 4));
  const start = Math.min(
    Math.max(0, current - Math.floor(visible / 2)),
    choices.length - visible,
  );
  /* One short of the width: some terminals wrap a line that fills it. */
  const width = Math.max(1, columns - 1);
  return [
    question,
    ...choices.slice(start, start + visible).map(({ label }, offset) => {
      const index = start + offset;
      return `${index === current ? ">" : " "} [${picked.has(index) ? "x" : " "}] ${label}`;
    }),
    `${picked.size} of ${choices.length} picked. Up/Down: move, Space: pick, A: all, Enter: done, Esc: cancel`,
  ].map((line) => cut(line, width));
}

/* The keys the checklist takes, by the name Node.js gives them. */
const KEYS = new Map<string | undefined, ChecklistKey>([
  ["up", "up"],
  ["k", "up"],
  ["down", "down"],
  ["j", "down"],
  ["pageup", "pageup"],
  ["pagedown", "pagedown"],
  ["home", "home"],
  ["end", "end"],
  ["space", "space"],
  ["a", "all"],
]);

interface KeyInput extends NodeJS.EventEmitter {
  setRawMode?(on: boolean): unknown;
  resume(): unknown;
  pause(): unknown;
}

interface Screen extends NodeJS.WritableStream {
  rows?: number;
  columns?: number;
}

/** Shows a checklist and reads keys until Enter or Esc; null when cancelled. */
export function runChecklist<T>(
  question: string,
  choices: Choice<T>[],
  input: KeyInput,
  output: Screen,
): Promise<T[] | null> {
  return new Promise((resolve) => {
    let list: Checklist<T> = {
      question,
      choices,
      current: 0,
      picked: new Set(),
    };
    let drawn = 0;
    const clear = () => {
      if (drawn > 0) moveCursor(output, 0, -drawn);
      cursorTo(output, 0);
      clearScreenDown(output);
    };
    const draw = () => {
      clear();
      const lines = renderChecklist(list, {
        rows: output.rows ?? 24,
        columns: output.columns ?? 80,
      });
      output.write(`${lines.join("\n")}\n`);
      drawn = lines.length;
    };
    const finish = (picked: T[] | null) => {
      input.off("keypress", onKey);
      input.setRawMode?.(false);
      input.pause();
      clear();
      if (picked) output.write(`${question} ${picked.length} picked.\n`);
      resolve(picked);
    };
    const onKey = (
      _text: string | undefined,
      key: { name?: string; ctrl?: boolean },
    ) => {
      if (key.name === "escape" || (key.ctrl && key.name === "c"))
        return finish(null);
      if (key.name === "return" || key.name === "enter")
        return finish(
          list.choices
            .filter((_, index) => list.picked.has(index))
            .map(({ value }) => value),
        );
      const pressed = KEYS.get(key.name);
      if (!pressed) return;
      list = pressKey(list, pressed);
      draw();
    };
    emitKeypressEvents(input as NodeJS.ReadableStream);
    input.setRawMode?.(true);
    input.on("keypress", onKey);
    input.resume();
    draw();
  });
}
