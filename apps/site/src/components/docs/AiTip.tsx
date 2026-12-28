import { Link } from "@/ui/base/link";

/* The text color made for the accent tint: the plain link color falls short of 4.5:1 on it. */
const TIP_LINK =
  "font-medium text-accent-text underline underline-offset-2 hover:decoration-2";

/** A pointer to the MCP server and the agent skill, under every docs page's description. */
export function AiTip() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-accent-soft px-3 py-2 text-text">
      <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
        AI tip
      </span>
      <span>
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
      </span>
    </p>
  );
}
