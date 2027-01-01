import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CodeBlock } from "./CodeBlock";

/* The markup the compile step writes: Shiki's pre, one span.line per line, newlines between. */
function shiki(language: string, lines: string[], title?: string) {
  const children = lines.flatMap((line, index) => [
    ...(index > 0 ? ["\n"] : []),
    h(
      "span",
      { key: index, className: index === 1 ? "line highlighted" : "line" },
      line,
    ),
  ]);
  return h(
    CodeBlock,
    { "data-language": language, "data-title": title, className: "shiki" },
    h("code", null, ...children),
  );
}

describe("CodeBlock", () => {
  it("draws a file with its name, Copy and a highlighted line in the success tint", () => {
    const html = renderToStaticMarkup(
      shiki(
        "css",
        ['@import "tailwindcss";', '@import "./adire-ui/index.css";'],
        "src/app/globals.css",
      ),
    );
    expect(html).toContain("src/app/globals.css");
    expect(html).toContain("Copy");
    expect(html).toContain("[&amp;_.line.highlighted]:bg-success-soft");
    expect(html).toContain('class="line highlighted"');
    expect(html).not.toContain('data-mode="dark"');
  });

  it("gives one npx adire-ui command a tab for each package manager", () => {
    const html = renderToStaticMarkup(
      shiki("bash", ["npx adire-ui add button"]),
    );
    expect(html).toContain("pnpm dlx adire-ui add button");
    expect(html).toContain("bunx adire-ui add button");
  });

  it("draws other shell code dark, without package-manager tabs", () => {
    const html = renderToStaticMarkup(
      shiki("bash", ["pnpm install", "pnpm dev"]),
    );
    expect(html).toContain('data-mode="dark"');
    expect(html).not.toContain("bunx");
  });

  it("draws a one-line sh fence as a plain command", () => {
    const html = renderToStaticMarkup(shiki("sh", ["npx adire-ui add button"]));
    expect(html).toContain('data-mode="dark"');
    expect(html).toContain("$ </span>npx adire-ui add button");
    expect(html).not.toContain("pnpm dlx");
    expect(html).not.toContain("Copy");
  });
});
