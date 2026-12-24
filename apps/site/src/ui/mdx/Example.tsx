import { getExampleUrl, highlightCode } from "@/lib/utils";
import { CodePanel } from "@/ui/blocks/CodePanel";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { CopyButton } from "@/ui/components/docs";
import { Tabs } from "@/ui/components/tabs";

export interface ExampleProps {
  /** The example's id, which the MDX compiler gives each ```tsx preview block. */
  id: string;
  /** The block's code, exactly as the page writes it. */
  code: string;
}

/** A ```tsx preview block: the code running in its frame, and the same code to read and copy. */
export async function Example({ id, code }: ExampleProps) {
  const lines = await highlightCode(code);
  return (
    <div className="not-prose overflow-hidden rounded-xl border border-border bg-surface-raised">
      <Tabs
        label="Example"
        size="xs"
        listClassName="bg-bg-subtle px-1"
        className="[&>[data-slot=tabs-panel]]:p-0"
        actions={<CopyButton text={code} />}
        items={[
          {
            value: "preview",
            label: "Preview",
            content: (
              <PreviewStage
                src={getExampleUrl(id)}
                title="Example"
                fitHeight
                className="min-h-40"
              />
            ),
          },
          {
            value: "code",
            label: "Code",
            content: (
              <CodePanel
                code={code}
                lines={lines}
                bare
                className="bg-surface-raised"
              />
            ),
          },
        ]}
      />
    </div>
  );
}
