import { DOCS_EXAMPLES } from "@/generated/examples";
import { highlightCode } from "@/lib/utils";
import { CodePanel } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/components/docs";
import { Tabs } from "@/ui/components/tabs";

export interface ExampleProps {
  /** The example's id, which the MDX compiler gives each ```tsx preview block. */
  id: string;
  /** The block's code, exactly as the page writes it. */
  code: string;
  title?: string;
}

/** A ```tsx preview block: the code running in the page, and the same code to read and copy. */
export async function Example({ id, code, title }: ExampleProps) {
  const load = DOCS_EXAMPLES[id];
  if (!load)
    throw new Error(
      `No example ${id}: run node scripts/build-examples.mjs, which \`pnpm dev\` runs on every change.`,
    );
  const [{ default: Demo }, lines] = await Promise.all([
    load(),
    highlightCode(code),
  ]);
  const name = title ? `${title} example` : "Example";
  return (
    <div className="not-prose overflow-hidden rounded-xl border border-border bg-surface-raised">
      <Tabs
        label={name}
        size="xs"
        listClassName="bg-bg-subtle px-1"
        className="[&>[data-slot=tabs-panel]]:p-0"
        actions={<CopyButton text={code} />}
        items={[
          {
            value: "preview",
            label: "Preview",
            content: (
              <div className="bg-surface-raised flex min-h-80 items-center justify-center">
                <div className="flex w-full flex-wrap items-center justify-center gap-3 p-6">
                  <Demo />
                </div>
              </div>
            ),
          },
          {
            value: "code",
            label: "Code",
            content: (
              <div
                /* The preview takes its example's height; the code keeps one fixed height and scrolls. */
                className="h-80 overflow-auto [&_pre]:max-h-none"
              >
                <CodePanel
                  code={code}
                  lines={lines}
                  bare
                  className="bg-surface-raised"
                />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
