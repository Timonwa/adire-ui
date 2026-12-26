import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ExampleLanguageDemo,
  ExampleLanguagePicker,
  ExampleLanguageProvider,
  type ExampleLanguage,
} from "./ExampleLanguages";

/* A right-to-left example's toolbar picker and preview, as Example renders them. */
function renderExample(defaultLanguage?: ExampleLanguage): string {
  const demo = createElement(ExampleLanguageDemo, {
    arabic: createElement("p", { dir: "rtl", lang: "ar" }, "نقش جديد"),
    english: createElement("p", null, "New pattern"),
  });
  return renderToStaticMarkup(
    createElement(
      ExampleLanguageProvider,
      { defaultLanguage },
      createElement(ExampleLanguagePicker),
      createElement("div", null, demo),
    ),
  );
}

describe("a right-to-left example's languages", () => {
  it("shows the Arabic version first and mounts only that one", () => {
    const html = renderExample();
    expect(html).toContain("نقش جديد");
    expect(html).not.toContain("New pattern");
  });

  it("shows the English version when it's chosen", () => {
    const html = renderExample("english");
    expect(html).toContain("New pattern");
    expect(html).not.toContain("نقش جديد");
  });

  it("labels the dropdown visibly and names each language", () => {
    const html = renderExample();
    const labelFor = html.match(/<label[^>]*for="([^"]+)"[^>]*>Language</)?.[1];
    expect(labelFor).toBeTruthy();
    expect(html).toContain(`id="${labelFor}"`);
    expect(html).toMatch(/role="combobox"/);
    /* The field shows the chosen language, and the list holds both. */
    expect(html).toMatch(/>Arabic</);
    expect(html).toMatch(/>English</);
  });

  it("refuses a preview outside the provider rather than guessing a language", () => {
    expect(() =>
      renderToStaticMarkup(
        createElement(ExampleLanguageDemo, { arabic: "a", english: "b" }),
      ),
    ).toThrow(/ExampleLanguageProvider/);
  });
});
