import { describe, expect, it } from "vitest";
import {
  clearStoredMode,
  readStoredMode,
  readSystemMode,
  setModeAttribute,
} from "../src/base/theme-mode-script";

/* Node has no window or document, so these run as they would in a server render. */
describe("theme mode helpers on the server", () => {
  it("read light and the fallback, and set and clear nothing, without throwing", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
    expect(readSystemMode()).toBe("light");
    expect(readStoredMode(undefined, "dark")).toBe("dark");
    expect(() => setModeAttribute("dark")).not.toThrow();
    expect(() => clearStoredMode()).not.toThrow();
  });
});
