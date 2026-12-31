import { Search } from "lucide-react";
import { Card } from "@/ui/composites/card";

const PROPS = [
  ["open", "{isOpen}"],
  ["onOpenChange", "{setIsOpen}"],
  ["onConfirm", "{deletePattern}"],
  ["tone", '"danger"'],
  ["title", '"Delete this pattern?"'],
  ["confirmLabel", '"Delete pattern"'],
] as const;

/** A picture of an AI tool looking a component up through the MCP server, then answering with its real props. */
export function AiChatPicture() {
  return (
    <Card
      variant="raised"
      size="lg"
      role="img"
      aria-label="An AI tool is asked for a delete confirmation. It looks up AlertDialog on Adire UI's MCP server, then answers with an AlertDialog that uses its real props."
      className="flex flex-col gap-5 text-sm"
    >
      <p className="max-w-[85%] self-end rounded-xl bg-accent-soft px-4 py-2.5 text-accent-text">
        Ask before someone deletes a pattern.
      </p>
      <div className="flex items-center gap-2.5 rounded-lg border border-border px-3.5 py-2.5">
        <Search className="size-4 shrink-0 text-subtle" />
        <p className="min-w-0 font-mono text-xs leading-5 text-muted">
          adire-ui · get_component{" "}
          <span className="text-heading">alert-dialog</span>
        </p>
      </div>
      <p className="text-text">
        AlertDialog does this. The danger tone marks it as a delete.
      </p>
      {/* Colored by hand in the code colors: one fixed shape, so the page loads no highlighter. */}
      <div className="rounded-lg border border-border bg-bg-inset p-4 font-mono text-xs leading-6 text-(--code-foreground)">
        <p>
          <span className="text-(--code-token-punctuation)">&lt;</span>
          <span className="text-(--code-token-constant)">AlertDialog</span>
        </p>
        {PROPS.map(([name, value]) => (
          <p key={name} className="ps-4">
            {name}=
            <span
              className={
                value.startsWith('"')
                  ? "text-(--code-token-string)"
                  : "text-(--code-token-punctuation)"
              }
            >
              {value}
            </span>
          </p>
        ))}
        <p className="text-(--code-token-punctuation)">/&gt;</p>
      </div>
    </Card>
  );
}
