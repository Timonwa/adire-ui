import { Link } from "@/ui/base/link";
import { PageTip } from "@/ui/mdx/PageTip";

/** The tip a page shows when its body has no PageTip of its own: the MCP server and the agent skill. */
export function AiTip() {
  return (
    <PageTip label="AI tip">
      Building with an AI tool? Connect the{" "}
      <Link href="/docs/get-started/mcp-server" variant="underline">
        MCP server
      </Link>{" "}
      or add the{" "}
      <Link href="/docs/get-started/ai-tools" variant="underline">
        agent skill
      </Link>
      .
    </PageTip>
  );
}
