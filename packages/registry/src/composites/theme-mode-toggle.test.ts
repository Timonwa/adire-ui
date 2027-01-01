import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ThemeModeToggle } from "@/ui/composites/theme-mode-toggle";

describe("ThemeModeToggle's source of the mode", () => {
  it("says what it needs when it has neither a mode nor a provider", () => {
    expect(() => renderToString(createElement(ThemeModeToggle))).toThrow(
      "ThemeModeToggle needs mode and onModeChange, or a <ThemeModeProvider> around it.",
    );
  });

  it("renders with its own mode and no provider", () => {
    const html = renderToString(
      createElement(ThemeModeToggle, { mode: "dark", onModeChange: () => {} }),
    );
    expect(html).toContain('data-slot="theme-mode-toggle"');
  });
});
