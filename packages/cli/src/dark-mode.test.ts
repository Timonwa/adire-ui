import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, sep } from "node:path";

const toPosix = (path: string) => path.split(sep).join("/");
import { describe, expect, it } from "vitest";
import { addThemeScript, addToHead, planDarkMode } from "./dark-mode.js";

const IMPORT = "@/ui/base/theme-mode-script";

describe("addThemeScript", () => {
  it("adds a <head> with ThemeModeScript when the layout has none, and imports it before the relative ones", () => {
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
import { ThemeModeScript } from "@/ui/base/theme-mode-script";
import "./globals.css";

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

  it("opens a self-closing <head />, keeping the script inside it", () => {
    expect(
      addThemeScript(`<html>\n  <head />\n  <body />\n</html>\n`, IMPORT),
    ).toContain(`  <head>\n    <ThemeModeScript />\n  </head>\n  <body />`);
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
  const app = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), "adire-ui-dark-"));
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    return root;
  };

  it("loads the script file from a client-only app's index.html", () => {
    const root = app({
      "index.html": `<html>\n  <head>\n    <title>x</title>\n  </head>\n</html>\n`,
    });
    const plan = planDarkMode(root, "vite", IMPORT);
    expect(plan.manual).toEqual([]);
    expect(
      plan.writes.map((write) => toPosix(write.path.slice(root.length + 1))),
    ).toEqual(["index.html"]);
    expect(plan.writes[0]?.content).toContain(
      `<head>\n    <script src="/adire-ui-mode.js"></script>`,
    );
  });

  it("falls back to a manual step for a layout it can't find or edit", () => {
    expect(planDarkMode(app({}), "next", IMPORT).manual.join()).toContain(
      "<ThemeModeScript />",
    );
    expect(
      planDarkMode(
        app({ "app/root.tsx": "export {}" }),
        "react-router",
        IMPORT,
      ).manual.join(),
    ).toContain("<ThemeModeScript />");
  });

  it("gives a setup it doesn't recognize a step to load the script file when there's no index.html", () => {
    const root = app({});
    const plan = planDarkMode(root, "unknown", IMPORT);
    expect(plan.writes).toEqual([]);
    expect(plan.manual.join()).toContain(
      `<script src="/adire-ui-mode.js"></script>`,
    );
    expect(plan.manual.join()).not.toContain("ThemeModeScript");
  });

  it("gives a client-only app whose page it can't edit the same step, such as one with no index.html", () => {
    const root = app({});
    const plan = planDarkMode(root, "vite", IMPORT);
    expect(plan.writes).toEqual([]);
    expect(plan.manual.join()).toContain("<head>");
  });

  it("keeps ThemeModeScript, and no script file, for a server-rendered framework", () => {
    const plan = planDarkMode(app({}), "next", IMPORT);
    expect(plan.writes).toEqual([]);
    expect(plan.manual.join()).toContain("<ThemeModeScript />");
  });

  const plan = (files: Record<string, string>) => {
    const root = app(files);
    const { writes, manual } = planDarkMode(root, "next", IMPORT);
    return {
      manual,
      written: Object.fromEntries(
        writes.map(({ path, content }) => [
          toPosix(path.slice(root.length + 1)),
          content,
        ]),
      ),
    };
  };
  const HTML = "<html>\n  <body />\n</html>\n";

  it("edits every Next.js layout that renders <html>, such as one per locale or route group", () => {
    const locale = plan({
      "src/app/layout.tsx": "export default ({ children }) => children;\n",
      "src/app/[locale]/layout.tsx": HTML,
    });
    expect(Object.keys(locale.written)).toEqual([
      "src/app/[locale]/layout.tsx",
    ]);
    expect(locale.manual).toEqual([]);

    const groups = plan({
      "app/(admin)/layout.tsx": HTML,
      "app/(site)/layout.jsx": HTML,
      "app/(site)/about/layout.tsx": "<section />\n",
    });
    expect(Object.keys(groups.written)).toEqual([
      "app/(admin)/layout.tsx",
      "app/(site)/layout.jsx",
    ]);
    for (const content of Object.values(groups.written))
      expect(content).toContain("<ThemeModeScript />");
  });

  it("names the layout whose <html> is in another file", () => {
    const { written, manual } = plan({
      "app/layout.tsx": "<Shell>{children}</Shell>\n",
    });
    expect(written).toEqual({});
    expect(manual).toHaveLength(1);
    expect(manual[0]).toContain(
      "in the file that renders <html> for app/layout.tsx",
    );
  });

  it("works in the Pages Router's _document, or says to create it", () => {
    const { written, manual } = plan({
      "pages/_app.tsx": "",
      "pages/_document.tsx": "<Html>\n  <Head />\n  <body />\n</Html>\n",
    });
    expect(written["pages/_document.tsx"]).toContain(
      "<Html suppressHydrationWarning>\n  <Head>\n    <ThemeModeScript />\n  </Head>",
    );
    expect(manual).toEqual([]);

    expect(plan({ "src/pages/_app.tsx": "" }).manual).toEqual([
      expect.stringContaining("Create src/pages/_document.tsx"),
    ]);
    /* A pages folder with only API routes renders no page. */
    expect(
      plan({ "app/layout.tsx": HTML, "pages/api/x.ts": "" }).manual,
    ).toEqual([]);
  });

  it("finds an Astro layout by its <head>, whatever its name, and a root layout in .jsx", () => {
    const astro = app({
      "src/layouts/Base.astro":
        "---\n---\n<html>\n  <head>\n  </head>\n</html>\n",
      "src/components/Header.astro": "<header />\n",
    });
    const { writes, manual } = planDarkMode(astro, "astro", IMPORT);
    expect(writes.map(({ path }) => path)).toEqual([
      join(astro, "src/layouts/Base.astro"),
    ]);
    expect(manual).toEqual([]);
    const start = app({ "app/routes/__root.jsx": HTML });
    expect(planDarkMode(start, "tanstack-start", IMPORT).writes).toHaveLength(
      1,
    );
  });
});
