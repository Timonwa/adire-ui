import { DOCS_EXAMPLES } from "@/generated/examples";
import { highlightCode } from "@/lib/utils";
import { CodePanel } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/base/copy-button";
import { Tabs } from "@/ui/composites/tabs";
import {
  ExampleLanguageDemo,
  ExampleLanguagePicker,
  ExampleLanguageProvider,
} from "./ExampleLanguages";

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
  const [{ default: Demo, English }, lines] = await Promise.all([
    load(),
    highlightCode(code),
  ]);
  const name = title ? `${title} example` : "Example";
  const tabs = (
    <Tabs
      label={name}
      size="xs"
      listClassName="bg-bg-inset px-1"
      className="[&>[data-slot=tabs-panel]]:p-0"
      actions={
        English ? (
          <span className="flex items-center gap-2">
            <ExampleLanguagePicker />
            <CopyButton
              value={code}
              labels={{ copy: "Copy the code" }}
              variant="ghost"
              tone="neutral"
              size="xs"
            />
          </span>
        ) : (
          <CopyButton
            value={code}
            labels={{ copy: "Copy the code" }}
            variant="ghost"
            tone="neutral"
            size="xs"
          />
        )
      }
      items={[
        {
          value: "preview",
          label: "Preview",
          content: (
            <div className="bg-surface-raised flex min-h-80 items-center justify-center">
              <div className="flex w-full flex-wrap items-center justify-center gap-3 p-6">
                {English ? (
                  <ExampleLanguageDemo
                    arabic={<Demo />}
                    english={<English />}
                  />
                ) : (
                  <Demo />
                )}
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
  );
  return (
    <div className="not-prose overflow-hidden rounded-xl border border-border bg-surface-raised">
      {/* A right-to-left example that also exports `English` gets a language picker; the code tab shows the whole file. */}
      {English ? (
        <ExampleLanguageProvider>{tabs}</ExampleLanguageProvider>
      ) : (
        tabs
      )}
    </div>
  );
}
