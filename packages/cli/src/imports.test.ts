import { describe, expect, it } from "vitest";
import { addImport } from "./imports.js";

const LINE = `import { ThemeModeScript } from "@/ui/base/theme-mode-script";`;

describe("addImport", () => {
  it("puts an alias import before the relative ones, in the file's quotes and semicolons", () => {
    expect(
      addImport(
        `import {\n  Scripts,\n} from '@tanstack/react-router'\n\nimport appCss from '../styles.css?url'\n\nexport {}\n`,
        LINE,
      ),
    ).toBe(
      `import {\n  Scripts,\n} from '@tanstack/react-router'\nimport { ThemeModeScript } from '@/ui/base/theme-mode-script'\n\nimport appCss from '../styles.css?url'\n\nexport {}\n`,
    );
  });

  it("puts it first when every import is relative, and at the top of a file with none", () => {
    expect(addImport(`"use client";\n\nimport "./a.css";\n`, LINE)).toBe(
      `"use client";\n\n${LINE}\nimport "./a.css";\n`,
    );
    expect(addImport(`export {};\n`, LINE)).toBe(`${LINE}\nexport {};\n`);
  });

  it("puts a relative import after the last one", () => {
    expect(
      addImport(
        `import a from "a";\nimport b from "./b";\n`,
        `import "./app.css";`,
      ),
    ).toBe(`import a from "a";\nimport b from "./b";\nimport "./app.css";\n`);
  });
});
