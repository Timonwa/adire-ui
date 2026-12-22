import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { ThemeToggle } from "@/ui/components/theme-toggle";

describe("ThemeToggle's source of the mode", () => {
  it("says what it needs when it has neither a mode nor a provider", () => {
    expect(() => renderToString(createElement(ThemeToggle))).toThrow(
      "ThemeToggle needs mode and onModeChange, or a <ThemeModeProvider> around it.",
    );
  });

  it("renders with a provider and no mode of its own", () => {
    const html = renderToString(
      createElement(ThemeModeProvider, null, createElement(ThemeToggle)),
    );
    expect(html).toContain('data-slot="theme-toggle"');
  });

  it("renders with its own mode and no provider", () => {
    const html = renderToString(
      createElement(ThemeToggle, { mode: "dark", onModeChange: () => {} }),
    );
    expect(html).toContain('data-slot="theme-toggle"');
  });
});
