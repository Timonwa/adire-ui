import { describe, expect, it } from "vitest";
import {
  clearStoredMode,
  readStoredMode,
  readSystemMode,
  setModeAttribute,
} from "../src/base/theme-mode-script";

/* Node has no window or document, so these run as they would in a server render. */
describe("theme mode helpers on the server", () => {
  it("has no browser globals here, so the checks below mean something", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it("reads light for the system setting", () => {
    expect(readSystemMode()).toBe("light");
  });

  it("reads the fallback for the stored choice", () => {
    expect(readStoredMode(undefined, "dark")).toBe("dark");
  });

  it("sets and clears nothing, without throwing", () => {
    expect(() => setModeAttribute("dark")).not.toThrow();
    expect(() => clearStoredMode()).not.toThrow();
  });
});
