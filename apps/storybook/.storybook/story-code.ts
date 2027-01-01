import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { exampleWithSetup } from "../../../packages/registry/scripts/example-code.mjs";

const STORY_FILE =
  /packages\/registry\/src\/(?:base|composites)\/(.+)\.stories\.tsx$/;

/* The docs file `pnpm build` writes for a component, a Firebase twin's included. */
const docsPath = (item: string) => {
  const name = item.replace(/-firebase$/, "");
  return new URL(
    `../../../packages/registry/r/${name === item ? "" : "firebase/"}docs/${name}.json`,
    import.meta.url,
  );
};

interface StoryDocs {
  stories?: { name: string; code?: string }[];
}

/**
 * Gives each story the code an app would write, as `parameters.appCode`, for the docs page's
 * code panel: Storybook's own version prints every arg, spies included, and no sample data.
 */
export function storyCode(): Plugin {
  return {
    name: "adire-ui:story-code",
    enforce: "pre",
    async transform(source, id) {
      const item = STORY_FILE.exec(id)?.[1];
      if (!item) return;
      const path = docsPath(item);
      if (!existsSync(path)) return;
      /* A rebuild rewrites the code without touching the story, which would keep the old one. */
      this.addWatchFile(fileURLToPath(path));
      const docs = JSON.parse(readFileSync(path, "utf8")) as StoryDocs;
      const lines = await Promise.all(
        (docs.stories ?? []).map(async ({ name, code }) =>
          /* Skips a story renamed or removed since the last `pnpm build`. */
          code && source.includes(`export const ${name}: Story`)
            ? `${name}.parameters = { ...${name}.parameters, appCode: ${JSON.stringify(await exampleWithSetup(source, code))} };`
            : "",
        ),
      );
      return { code: `${source}\n${lines.join("\n")}`, map: null };
    },
  };
}
