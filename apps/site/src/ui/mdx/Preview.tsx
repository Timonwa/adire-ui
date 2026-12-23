import { getStoryCode } from "@/lib/server/data/story-code.data";
import { findComponent, getHighlightedCode, isReleased } from "@/lib/server";
import type { ComponentEntry } from "@/lib/types";
import { CodePanel } from "@/ui/blocks/CodePanel";
import type { CodeLang } from "@/lib/types";
import { NotReleased } from "@/ui/blocks/NotReleased";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { getPreviewUrl } from "@/lib/utils";
import { Tabs } from "@/ui/components/tabs";
import { CopyButton } from "@/ui/components/docs";

/* Preview and Code share one height, so switching tabs never moves the page; longer code scrolls. */
const PANEL_HEIGHT = "h-[19rem]";

export interface PreviewProps {
  /** A story's export name, such as "Sizes". */
  story: string;
  /** The component whose story it is, as "base/button"; a component page's own by default. */
  of?: string;
  /** Names the tabs and the story's frame for screen readers; defaults to the story's name. */
  title?: string;
  /* Never set: every example is a story from the latest release, rendered in its frame. */
  children?: never;
}

interface BoundPreviewProps extends PreviewProps {
  component?: ComponentEntry;
}

function findOf(of: string): ComponentEntry {
  const [tier, name] = of.split("/");
  const found = tier && name ? findComponent(tier, name) : null;
  if (!found) throw new Error(`<Preview of="${of}"> names no component.`);
  return found;
}

/** One of the latest release's stories beside its code, as Preview and Code tabs. */
export async function Preview({
  component: pageComponent,
  story,
  of,
  title,
  children,
}: BoundPreviewProps) {
  const lang: CodeLang = "tsx";
  const name = title ?? story;
  if (children !== undefined || !story)
    throw new Error(
      `<Preview> shows a story from the release: <Preview story="…" of="base/button" />, never live children.`,
    );
  const component = of ? findOf(of) : pageComponent;
  if (!component)
    throw new Error(
      `<Preview story="${story}" /> outside a component page needs of="<tier>/<name>".`,
    );
  if (!isReleased(component))
    return <NotReleased title={component.title} heightClass={PANEL_HEIGHT} />;
  const code = getStoryCode(component.tier, component.name, story);
  if (code === null)
    throw new Error(
      `No code for ${component.tier}/${component.name} ${story} in the release. Run scripts/fetch-release.mjs, then scripts/build-story-code.mjs.`,
    );
  const preview = (
    <PreviewStage
      src={getPreviewUrl(component.tier, component.name, story)}
      title={`${component.title}, ${name}`}
      className={PANEL_HEIGHT}
    />
  );

  const lines = await getHighlightedCode(code, lang);
  return (
    <div className="not-prose overflow-hidden rounded-xl border border-border bg-surface-raised">
      <Tabs
        label={`${name} example`}
        size="xs"
        listClassName="px-1"
        className="[&>[data-slot=tabs-panel]]:p-0"
        actions={<CopyButton text={code} />}
        items={[
          { value: "preview", label: "Preview", content: preview },
          {
            value: "code",
            label: "Code",
            content: (
              <CodePanel
                code={code}
                lang={lang}
                lines={lines}
                bare
                heightClass={PANEL_HEIGHT}
                className="bg-surface-raised"
              />
            ),
          },
        ]}
      />
    </div>
  );
}

/** Preview bound to a component page's component, for its `story` examples; `of` still names another. */
export function bindPreview(component: ComponentEntry) {
  return function ComponentPreview(props: PreviewProps) {
    return <Preview component={component} {...props} />;
  };
}
