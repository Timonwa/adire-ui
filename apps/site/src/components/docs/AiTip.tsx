import { Link } from "@/ui/base/link";
import { PageTip } from "@/ui/mdx/PageTip";

/* The text color made for the accent tint: the plain link color falls short of 4.5:1 on it. */
const TIP_LINK =
  "font-medium text-accent-text underline underline-offset-2 hover:decoration-2";

/** The tip a page shows when its body has no PageTip of its own: the MCP server and the agent skill. */
export function AiTip() {
  return (
    <PageTip label="AI tip">
      Building with an AI tool? Connect the{" "}
      <Link
        href="/docs/get-started/mcp-server"
        variant="none"
        className={TIP_LINK}
      >
        MCP server
      </Link>{" "}
      or add the{" "}
      <Link
        href="/docs/get-started/ai-tools"
        variant="none"
        className={TIP_LINK}
      >
        agent skill
      </Link>
      .
    </PageTip>
  );
}
