import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* Every exported component names its root with data-slot="<kebab-case name>", the hook
   apps style parts by and the scope `--density` is applied in. */

const DIRS = ["src/base", "src/composites"];
const files = DIRS.flatMap((dir) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(".tsx") && !file.includes(".stories."))
    .map((file) => join(dir, file)),
);

/** Components with no element of their own to name, each with the reason. */
const NO_SLOT: Record<string, string> = {
  LinkProvider: "a context provider",
  ImageProvider: "a context provider",
  ThemeModeProvider: "a context provider",
  ThemeModeScript: "an inline <script>",
  Lightbox: "renders LightboxViewer inside Suspense",
  LightboxViewer: "renders the third-party lightbox",
  ListFilterMenu: "its root is Popover, which carries popover",
  DataTableFilterMenu: "renders ListFilterMenu",
  DataTableFilter: "renders ListFilterMenu",
  DataTableSortMenu: "renders ListFilterMenu",
  DataTableColumnsMenu: "renders Menu, which keeps its own slot",
  DataTableAnnouncer: "a visually hidden live region",
  LiveText: "text inside its host's live region",
  InputGroupSelect: "renders Select, which keeps its own slot",
  /* Shared parts carry the slots their host names them with, so each component owns its slots. */
  StatePanel: "takes its host's slots through `slots`",
  ModalPanel: "takes its host's slot through `dialogProps`",
  PanelClose: "takes its host's slot through ModalPanel's `closeProps`",
  BusyWrap: "takes its host's slot as `data-slot`",
  PageBar: "takes its host's slots through `slots`",
  FieldMessages: "draws its host's slots, passed as `slots`",
  TabBadge: "takes its host's slot as `data-slot`",
  ListOption: "takes its host's slots through `slots`",
  MenuList: "renders the `menu` panel its host places",
  Menu: "renders MenuList, whose panel carries the `menu` slot",
};

const toKebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const components = files.flatMap((file) => {
  const source = readFileSync(file, "utf8");
  return [...source.matchAll(/^export function ([A-Z]\w*)/gm)].map(
    ([, name]) => ({ file, name: name as string, source }),
  );
});

describe("data-slot", () => {
  it.each(components.filter(({ name }) => !(name in NO_SLOT)))(
    "$name names its root",
    ({ name, source }) => {
      const slot = toKebab(name);
      expect(
        source.includes(`data-slot="${slot}"`) ||
          source.includes(`"data-slot": "${slot}"`),
      ).toBe(true);
    },
  );

  it("lists only exceptions that still exist", () => {
    const names = new Set(components.map(({ name }) => name));
    expect(Object.keys(NO_SLOT).filter((name) => !names.has(name))).toEqual([]);
  });

  it("builds no slot from a template, so every name is searchable", () => {
    const built = files.filter((file) =>
      /data-slot=\{`/.test(readFileSync(file, "utf8")),
    );
    expect(built).toEqual([]);
  });
});
