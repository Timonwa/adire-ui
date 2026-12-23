import { renderToStaticMarkup } from "react-dom/server";
import {
  getStoryArgs,
  renderStory,
  getCodeDefaults,
  toModule,
} from "./module.utils";
import { toCode } from "./to-code.utils";

const ENTITIES: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
  "&quot;": '"',
  "&#x27;": "'",
};

/* Renders the story inside a component, so a story whose render uses hooks works, and returns the
   code as the component's text. Run in Node by scripts/build-story-code.mjs, where names survive. */
function StoryCodeText({
  loaded,
  exportName,
}: {
  loaded: unknown;
  exportName: string;
}) {
  const storyModule = toModule(loaded);
  const element = renderStory(
    storyModule,
    exportName,
    getStoryArgs(storyModule, exportName),
  );
  return <>{toCode(element, { defaults: getCodeDefaults(storyModule) })}</>;
}

/* Storybook's own docs.source.code, for a story whose rendered output reads worse than its source. */
function getSourceCode(loaded: unknown, exportName: string): string | null {
  const parameters = toModule(loaded).stories[exportName]?.parameters;
  const docs = parameters?.docs;
  if (typeof docs !== "object" || docs === null || !("source" in docs))
    return null;
  const { source } = docs;
  return typeof source === "object" &&
    source !== null &&
    "code" in source &&
    typeof source.code === "string"
    ? source.code
    : null;
}

/** One story's code, as a reader would write it. */
export function renderStoryCode(loaded: unknown, exportName: string): string {
  const sourceCode = getSourceCode(loaded, exportName);
  if (sourceCode !== null) return sourceCode;
  return renderToStaticMarkup(
    <StoryCodeText loaded={loaded} exportName={exportName} />,
  ).replace(/&(lt|gt|amp|quot|#x27);/g, (entity) => ENTITIES[entity] ?? entity);
}
