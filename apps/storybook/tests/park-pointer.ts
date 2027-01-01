import { beforeEach } from "vitest";
import { commands } from "vitest/browser";

declare module "vitest/browser" {
  interface BrowserCommands {
    parkPointer: () => Promise<void>;
  }
}

/* Before every story in Chromium, so only the events its play function sends count as a pointer. */
beforeEach(() => commands.parkPointer());
