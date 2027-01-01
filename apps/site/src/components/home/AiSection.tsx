import { Code } from "@/ui/base/code";
import { List, ListItem } from "@/ui/base/list";
import { AiChatPicture } from "./AiChatPicture";
import { Card, CardDescription, CardTitle } from "@/ui/composites/card";
import { HomeSection } from "./HomeSection";
import { SectionHeading } from "./SectionHeading";

const OFFERS = [
  { title: "MCP server", detail: <Code>npx adire-ui mcp add</Code> },
  {
    title: "Agent skills",
    detail: "Teach your AI tool to build with Adire UI",
  },
  { title: "Copy page", detail: "Any docs page as Markdown" },
  { title: "Open in a chat", detail: "Claude, ChatGPT, and more" },
];

/** How an AI tool learns Adire UI: the MCP server, the skills and the docs. */
export function AiSection() {
  return (
    <HomeSection>
      <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-6">
          <SectionHeading accent="knows the components">
            Your AI tool
          </SectionHeading>
          <p className="text-lg text-muted">
            Connect Claude Code, Cursor, or VS Code to Adire UI&apos;s MCP
            server, and it looks up the real props, examples, and theme colors
            instead of guessing.
          </p>
          <List marker="none" size="sm" className="grid gap-3 sm:grid-cols-2">
            {OFFERS.map((offer) => (
              <ListItem key={offer.title}>
                <Card size="sm" className="h-full">
                  <CardTitle>{offer.title}</CardTitle>
                  <CardDescription>{offer.detail}</CardDescription>
                </Card>
              </ListItem>
            ))}
          </List>
        </div>
        <AiChatPicture />
      </div>
    </HomeSection>
  );
}
