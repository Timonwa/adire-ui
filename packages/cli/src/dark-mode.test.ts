import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";

const toPosix = (path: string) => path.split(sep).join("/");
import { describe, expect, it } from "vitest";
import { addThemeScript, addToHead, planDarkMode } from "./dark-mode.js";

const IMPORT = "@/ui/base/theme-mode-script";

describe("addThemeScript", () => {
  it("adds a <head> with ThemeModeScript when the layout has none, and imports it after the last import", () => {
    const layout = `import type { Metadata } from "next";
import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={\`\${font.variable} h-full\`}
    >
      <body>{children}</body>
    </html>
  );
}
`;
    expect(addThemeScript(layout, IMPORT))
      .toBe(`import type { Metadata } from "next";
import "./globals.css";
import { ThemeModeScript } from "@/ui/base/theme-mode-script";

export default function RootLayout({ children }) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={\`\${font.variable} h-full\`}
    >
      <head>
        <ThemeModeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
`);
  });

  it("puts ThemeModeScript first in an existing <head>, keeping the tabs the file uses", () => {
    const layout = `import {\n\tLinks,\n\tMeta,\n} from "react-router";\n\nexport function Layout() {\n\treturn (\n\t\t<html lang="en">\n\t\t\t<head>\n\t\t\t\t<Meta />\n\t\t\t</head>\n\t\t</html>\n\t);\n}\n`;
    expect(addThemeScript(layout, "~/ui/base/theme-mode-script")).toBe(
      `import {\n\tLinks,\n\tMeta,\n} from "react-router";\nimport { ThemeModeScript } from "~/ui/base/theme-mode-script";\n\nexport function Layout() {\n\treturn (\n\t\t<html suppressHydrationWarning lang="en">\n\t\t\t<head>\n\t\t\t\t<ThemeModeScript />\n\t\t\t\t<Meta />\n\t\t\t</head>\n\t\t</html>\n\t);\n}\n`,
    );
  });

  it("changes nothing when ThemeModeScript is there, and gives null without <html>", () => {
    const done = `import { ThemeModeScript } from "x";\n<html><head><ThemeModeScript /></head></html>`;
    expect(addThemeScript(done, IMPORT)).toBe(done);
    expect(
      addThemeScript(`export const App = () => <div />;`, IMPORT),
    ).toBeNull();
  });

  it("isn't fooled by > inside an attribute's expression", () => {
    const layout = `<html className={a > b ? "x" : "y"}>\n  <body />\n</html>\n`;
    expect(addThemeScript(layout, IMPORT)).toContain(
      `<html suppressHydrationWarning className={a > b ? "x" : "y"}>\n  <head>\n    <ThemeModeScript />\n  </head>\n  <body />`,
    );
  });
});

describe("addToHead", () => {
  it("adds the line first in <head>, once", () => {
    const html = `<html>\n  <head>\n    <meta charset="UTF-8" />\n  </head>\n</html>\n`;
    const once = addToHead(
      html,
      `<script src="/adire-ui-mode.js"></script>`,
      "adire-ui-mode.js",
    );
    expect(once).toBe(
      `<html>\n  <head>\n    <script src="/adire-ui-mode.js"></script>\n    <meta charset="UTF-8" />\n  </head>\n</html>\n`,
    );
    expect(addToHead(once ?? "", "<script></script>", "adire-ui-mode.js")).toBe(
      once,
    );
    expect(addToHead("<div></div>", "x", "x")).toBeNull();
  });
});

describe("planDarkMode", () => {
  const SCRIPT = "/* mode */\n(function(){})()\n";
  const app = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), "adire-ui-dark-"));
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    return root;
  };

  it("gives a client-only app the script file in public/ and a tag in index.html", () => {
    const root = app({
      "index.html": `<html>\n  <head>\n    <title>x</title>\n  </head>\n</html>\n`,
    });
    const plan = planDarkMode(
      root,
      "vite",
      IMPORT,
      "/* mode */\n(function(){})()\n",
    );
    expect(plan.manual).toBeNull();
    expect(
      plan.writes.map((write) => toPosix(write.path.slice(root.length + 1))),
    ).toEqual(["public/adire-ui-mode.js", "index.html"]);
    expect(plan.writes[1]?.content).toContain(
      `<head>\n    <script src="/adire-ui-mode.js"></script>`,
    );
  });

  it("falls back to a manual step for a layout it can't find or edit", () => {
    expect(planDarkMode(app({}), "next", IMPORT, null).manual).toContain(
      "<ThemeModeScript />",
    );
    expect(
      planDarkMode(
        app({ "app/root.tsx": "export {}" }),
        "react-router",
        IMPORT,
        null,
      ).manual,
    ).toContain("<ThemeModeScript />");
  });

  it("gives a setup it doesn't recognize the script file, and a step to load it when there's no index.html", () => {
    const root = app({});
    const plan = planDarkMode(root, "unknown", IMPORT, SCRIPT);
    expect(
      plan.writes.map((write) => toPosix(write.path.slice(root.length + 1))),
    ).toEqual(["public/adire-ui-mode.js"]);
    expect(plan.manual).toContain(`<script src="/adire-ui-mode.js"></script>`);
    expect(plan.manual).not.toContain("ThemeModeScript");
  });

  it("writes the script file for a client-only app whose page it can't edit, such as one with no index.html", () => {
    const root = app({});
    const plan = planDarkMode(root, "vite", IMPORT, SCRIPT);
    expect(
      plan.writes.map((write) => toPosix(write.path.slice(root.length + 1))),
    ).toEqual(["public/adire-ui-mode.js"]);
    expect(plan.manual).toContain("<head>");
  });

  it("keeps ThemeModeScript, and no script file, for a server-rendered framework", () => {
    const plan = planDarkMode(app({}), "next", IMPORT, SCRIPT);
    expect(plan.writes).toEqual([]);
    expect(plan.manual).toContain("<ThemeModeScript />");
  });
});
