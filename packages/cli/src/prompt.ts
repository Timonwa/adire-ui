import { createInterface } from "node:readline/promises";
import { runChecklist } from "./checklist.js";

export interface Choice<T> {
  label: string;
  value: T;
}

/** Everything a command says and asks, so tests can answer without a terminal. */
export interface Io {
  log(message: string): void;
  select<T>(
    question: string,
    choices: Choice<T>[],
    defaultIndex?: number,
  ): Promise<T>;
  /** Picks any number of choices; null when the user cancels. */
  pickMany<T>(question: string, choices: Choice<T>[]): Promise<T[] | null>;
  confirm(question: string, defaultYes?: boolean): Promise<boolean>;
  /** False without a terminal (CI, a pipe): questions can't be asked there. */
  readonly interactive: boolean;
}

export function createTerminalIo(): Io {
  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const ask = async (question: string) => {
    const readline = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      return (await readline.question(question)).trim();
    } finally {
      readline.close();
    }
  };
  return {
    interactive,
    log: (message) => process.stdout.write(`${message}\n`),
    async select(question, choices, defaultIndex = 0) {
      process.stdout.write(`${question}\n`);
      choices.forEach((choice, index) =>
        process.stdout.write(
          `  ${index + 1}. ${choice.label}${index === defaultIndex ? " (default)" : ""}\n`,
        ),
      );
      for (;;) {
        const answer = await ask(
          `Choose 1-${choices.length} [${defaultIndex + 1}]: `,
        );
        const index = answer === "" ? defaultIndex : Number(answer) - 1;
        const choice = choices[index];
        if (choice) return choice.value;
      }
    },
    pickMany: (question, choices) =>
      runChecklist(question, choices, process.stdin, process.stdout),
    async confirm(question, defaultYes = true) {
      const answer = (
        await ask(`${question} ${defaultYes ? "[Y/n]" : "[y/N]"} `)
      ).toLowerCase();
      return answer === "" ? defaultYes : answer.startsWith("y");
    },
  };
}
