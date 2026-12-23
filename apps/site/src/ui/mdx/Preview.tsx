import type { ReactNode } from "react";
import { getStoryCode } from "@/lib/server/data/story-code.data";
import { getHighlightedCode } from "@/lib/server";
import type { ComponentEntry } from "@/lib/types";
import { CodePanel } from "@/ui/blocks/CodePanel";
import type { CodeLang } from "@/lib/types";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { Tabs } from "@/ui/components/tabs";
import { CopyButton } from "@/ui/components/docs";

/* Preview and Code share one height, so switching tabs never moves the page; longer code scrolls. */
const PANEL_HEIGHT = "h-[19rem]";

export interface PreviewProps {
  /** A story of the page's component, such as "Sizes"; needs the component from getComponentMDXComponents. */
  story?: string;
  /** The code shown beside live `children`. */
  code?: string;
  lang?: CodeLang;
  /** Names the tabs and the story's frame for screen readers; defaults to the story's name. */
  title?: string;
  children?: ReactNode;
}

interface BoundPreviewProps extends PreviewProps {
  component?: ComponentEntry;
}

/** One rendered result beside its code, as Preview and Code tabs: a component's story, or live children. */
export async function Preview({
  component,
  story,
  code: ownCode,
  lang = "tsx",
  title,
  children,
}: BoundPreviewProps) {
  let code = ownCode;
  let preview: ReactNode;
  const name = title ?? story ?? "Example";

  if (story) {
    if (!component)
      throw new Error(
        `<Preview story="${story}" /> is only for component pages.`,
      );
    code = getStoryCode(component.tier, component.name, story) ?? undefined;
    if (code === undefined)
      throw new Error(
        `No code for ${component.tier}/${component.name} ${story}. Run scripts/build-story-code.mjs.`,
      );
    preview = (
      <PreviewStage
        tier={component.tier}
        name={component.name}
        exportName={story}
        title={`${component.title}, ${name}`}
        heightClass={PANEL_HEIGHT}
        framed={false}
        surface="raised"
      />
    );
  } else {
    if (code === undefined)
      throw new Error("<Preview> needs a story, or children and their code.");
    preview = (
      <div
        className={`dot-field flex items-center justify-center overflow-auto p-6 ${PANEL_HEIGHT}`}
      >
        {children}
      </div>
    );
  }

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

/** Preview bound to a component page's component, for its `story` examples. */
export function bindPreview(component: ComponentEntry) {
  return function ComponentPreview(props: PreviewProps) {
    return <Preview component={component} {...props} />;
  };
}
