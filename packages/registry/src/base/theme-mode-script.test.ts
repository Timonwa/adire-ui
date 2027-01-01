import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import {
  ThemeModeScript,
  applyMode,
  clearStoredMode,
  readStoredMode,
  saveMode,
} from "@/ui/base/theme-mode-script";
import modeScriptFile from "../public/adire-ui-mode.js?raw";

const KEY = "theme-mode-script-test";

function blockStorage() {
  const { getItem, setItem } = Storage.prototype;
  Storage.prototype.getItem = () => {
    throw new Error("blocked");
  };
  Storage.prototype.setItem = () => {
    throw new Error("blocked");
  };
  return () => {
    Storage.prototype.getItem = getItem;
    Storage.prototype.setItem = setItem;
  };
}

/* The markup's inline script, run the way the parser would run it. */
function runThemeScript(props: Parameters<typeof ThemeModeScript>[0]) {
  const markup = renderToStaticMarkup(createElement(ThemeModeScript, props));
  const code = markup.replace(/^<script[^>]*>|<\/script>$/g, "");
  new Function(code)();
  return markup;
}

afterEach(() => {
  document.documentElement.removeAttribute("data-mode");
  document.documentElement.style.colorScheme = "";
  localStorage.removeItem(KEY);
});

describe("applyMode", () => {
  it("applies an explicit mode, its color-scheme, and persists the choice", () => {
    expect(applyMode("dark", KEY)).toBe("dark");
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(localStorage.getItem(KEY)).toBe("dark");
  });

  it("resolves system to the OS preference but stores the choice as system", () => {
    const osPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    expect(applyMode("system", KEY)).toBe(osPrefersDark ? "dark" : "light");
    expect(localStorage.getItem(KEY)).toBe("system");
  });

  it("still applies the mode, and remembers the choice, when storage throws", () => {
    /* Its own key: the remembered choice outlives the test, by design. */
    const blockedKey = `${KEY}-blocked`;
    const restore = blockStorage();
    try {
      expect(applyMode("dark", blockedKey)).toBe("dark");
      expect(document.documentElement.dataset.mode).toBe("dark");
      /* Read back from memory, so a toggle still shows what was picked. */
      expect(readStoredMode(blockedKey, "light")).toBe("dark");
    } finally {
      restore();
    }
  });
});

describe("readStoredMode", () => {
  it("prefers a choice storage refused over an older stored one", () => {
    const fullKey = `${KEY}-full`;
    localStorage.setItem(fullKey, "light");
    /* A full quota: writes are refused, reads still work. */
    const { setItem } = Storage.prototype;
    Storage.prototype.setItem = () => {
      throw new Error("quota");
    };
    try {
      applyMode("dark", fullKey);
      expect(readStoredMode(fullKey)).toBe("dark");
    } finally {
      Storage.prototype.setItem = setItem;
      localStorage.removeItem(fullKey);
    }
  });

  it("ignores a stored value that is not a mode", () => {
    localStorage.setItem(KEY, "blue");
    expect(readStoredMode(KEY, "light")).toBe("light");
  });
});

describe("saveMode", () => {
  it("saves a choice without changing the page", () => {
    document.documentElement.setAttribute("data-mode", "light");
    saveMode("dark", KEY);
    expect(localStorage.getItem(KEY)).toBe("dark");
    expect(document.documentElement.getAttribute("data-mode")).toBe("light");
  });
});

describe("clearStoredMode", () => {
  it("forgets a stored choice, so the fallback applies again", () => {
    applyMode("dark", KEY);
    expect(readStoredMode(KEY, "light")).toBe("dark");
    clearStoredMode(KEY);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(readStoredMode(KEY, "light")).toBe("light");
  });

  it("forgets a choice storage refused, too", () => {
    const restore = blockStorage();
    try {
      applyMode("dark", KEY);
      expect(readStoredMode(KEY, "light")).toBe("dark");
      clearStoredMode(KEY);
      expect(readStoredMode(KEY, "light")).toBe("light");
    } finally {
      restore();
    }
  });
});

describe("ThemeModeScript", () => {
  it("falls back to the default for a stored value that is not a mode", () => {
    localStorage.setItem(KEY, "blue");
    runThemeScript({ storageKey: KEY, defaultMode: "dark" });
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("uses a valid stored choice over the default", () => {
    localStorage.setItem(KEY, "light");
    runThemeScript({ storageKey: KEY, defaultMode: "dark" });
    expect(document.documentElement.dataset.mode).toBe("light");
  });

  it("uses a mode the server already knows over a stored one", () => {
    localStorage.setItem(KEY, "dark");
    const markup = runThemeScript({ storageKey: KEY, mode: "light" });
    expect(document.documentElement.dataset.mode).toBe("light");
    expect(markup).not.toContain("localStorage");
  });

  it("escapes a storage key that would close the script tag", () => {
    const markup = renderToStaticMarkup(
      createElement(ThemeModeScript, { storageKey: "</script><b>x" }),
    );
    expect(markup.match(/<\/script>/g)).toHaveLength(1);
    expect(markup).toContain("\\u003c/script>");
  });

  it("carries the nonce a strict Content-Security-Policy needs", () => {
    const markup = renderToStaticMarkup(
      createElement(ThemeModeScript, { nonce: "r4nd0m" }),
    );
    expect(markup).toContain('nonce="r4nd0m"');
  });
});

describe("adire-ui-mode.js", () => {
  it("is ThemeModeScript's default script, for apps that load it from index.html", () => {
    /* Two copies of one script: this fails the moment either changes alone. */
    const markup = renderToStaticMarkup(createElement(ThemeModeScript, {}));
    const inline = markup.replace(/^<script[^>]*>|<\/script>$/g, "");
    const file = modeScriptFile.replace(/^\/\*[\s\S]*?\*\/\n/, "").trim();
    expect(inline.length).toBeGreaterThan(100);
    expect(file).toBe(inline);
  });
});
