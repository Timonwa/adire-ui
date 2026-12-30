import { createInterface } from "node:readline/promises";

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
  confirm(question: string, defaultYes?: boolean): Promise<boolean>;
  /** False without a terminal (CI, a pipe): questions can't be asked there. */
  readonly interactive: boolean;
}

/** Lets a command finish when what it's piped to stops reading, as `head` does; any other error still throws. */
export function ignoreClosedPipe(stream: {
  on(event: "error", listener: (error: NodeJS.ErrnoException) => void): unknown;
}): void {
  stream.on("error", (error) => {
    /* EOF is how Windows can report the same closed pipe. */
    if (error.code !== "EPIPE" && error.code !== "EOF") throw error;
  });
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
    async confirm(question, defaultYes = true) {
      const answer = (
        await ask(`${question} ${defaultYes ? "[Y/n]" : "[y/N]"} `)
      ).toLowerCase();
      return answer === "" ? defaultYes : answer.startsWith("y");
    },
  };
}
