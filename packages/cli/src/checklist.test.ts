import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import {
  type Checklist,
  type ChecklistKey,
  pressKey,
  renderChecklist,
  runChecklist,
} from "./checklist.js";

const choices = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    label: `item ${index}`,
    value: index,
  }));

const press = (count: number, ...keys: ChecklistKey[]) =>
  keys.reduce<Checklist<number>>((list, key) => pressKey(list, key), {
    question: "Which?",
    choices: choices(count),
    current: 0,
    picked: new Set(),
  });

describe("pressKey", () => {
  it("moves with wrapping, and by pages without", () => {
    expect(press(30, "up").current).toBe(29);
    expect(press(30, "up", "down").current).toBe(0);
    expect(press(30, "pagedown", "down").current).toBe(11);
    expect(press(30, "end", "pagedown").current).toBe(29);
    expect(press(30, "down", "pageup").current).toBe(0);
    expect(press(30, "end", "home").current).toBe(0);
  });

  it("picks and unpicks one with space, and all with one key", () => {
    expect([...press(3, "down", "space").picked]).toEqual([1]);
    expect([...press(3, "space", "space").picked]).toEqual([]);
    expect([...press(3, "space", "all").picked]).toEqual([0, 1, 2]);
    expect([...press(3, "all", "all").picked]).toEqual([]);
  });
});

describe("renderChecklist", () => {
  it("shows what's current and picked, and the keys", () => {
    expect(
      renderChecklist(press(2, "space", "down"), { rows: 24, columns: 200 }),
    ).toEqual([
      "Which?",
      "  [x] item 0",
      "> [ ] item 1",
      "1 of 2 picked. Up/Down: move, Space: pick, A: all, Enter: done, Esc: cancel",
    ]);
  });

  it("fits a small terminal, keeping the current row in view", () => {
    for (const keys of [[], ["end"], ["pagedown"]] as ChecklistKey[][]) {
      const list = press(50, ...keys);
      const lines = renderChecklist(list, { rows: 10, columns: 12 });
      expect(lines.length).toBeLessThan(10);
      expect(lines.every((line) => line.length < 12)).toBe(true);
      expect(lines.find((line) => line.startsWith(">"))).toContain("item");
    }
    expect(
      renderChecklist(press(50, "end"), { rows: 10, columns: 80 }),
    ).toContain("> [ ] item 49");
  });
});

describe("runChecklist", () => {
  function open() {
    const input = Object.assign(new EventEmitter(), {
      setRawMode: vi.fn(),
      resume: vi.fn(),
      pause: vi.fn(),
    });
    const output = new PassThrough();
    let text = "";
    output.on("data", (chunk: Buffer) => (text += chunk.toString()));
    const answer = runChecklist("Which?", choices(3), input, output);
    return {
      input,
      answer,
      key: (name: string, ctrl = false) =>
        input.emit("keypress", undefined, { name, ctrl }),
      printed: () => text,
    };
  }

  it("returns what was picked on Enter, and gives the terminal back", async () => {
    const { input, answer, key, printed } = open();
    key("down");
    key("space");
    key("x");
    key("return");
    await expect(answer).resolves.toEqual([1]);
    expect(printed()).toContain("Which? 1 picked.");
    expect(input.setRawMode.mock.calls).toEqual([[true], [false]]);
    expect(input.pause).toHaveBeenCalled();
    expect(input.listenerCount("keypress")).toBe(0);
  });

  it("returns null on Esc and Ctrl+C", async () => {
    for (const [name, ctrl] of [
      ["escape", false],
      ["c", true],
    ] as const) {
      const { answer, key, input } = open();
      key("space");
      key(name, ctrl);
      await expect(answer).resolves.toBeNull();
      expect(input.setRawMode).toHaveBeenLastCalledWith(false);
    }
  });
});
