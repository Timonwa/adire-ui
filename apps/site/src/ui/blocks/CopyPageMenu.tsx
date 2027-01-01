"use client";

import { useState } from "react";
import {
  Asterisk,
  Check,
  ChevronDown,
  Copy,
  FileCode,
  FileText,
  MessageCircle,
  MousePointer2,
  Search,
} from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Menu, type MenuItem } from "@/ui/composites/menu";
import { useCopyToClipboard } from "@/lib/hooks";
import { VisuallyHidden } from "@/ui/base/visually-hidden";

function openAssistant(base: string, markdownUrl: string) {
  /* The Markdown copy carries every code sample and table, so the assistant reads the whole page. */
  const markdown = new URL(markdownUrl, window.location.origin).href;
  const prompt = `I'm looking at this Adire UI documentation: ${window.location.href} (also as Markdown: ${markdown}). Help me understand how to use it. Be ready to explain concepts, give examples, or help debug my code based on it.`;
  window.open(`${base}${encodeURIComponent(prompt)}`, "_blank", "noopener");
}

/* Each assistant opens with the page's address, its Markdown copy and what you want help with. */
const ASSISTANTS = [
  {
    id: "claude",
    name: "Claude",
    url: "https://claude.ai/new?q=",
    icon: <Asterisk />,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    url: "https://chatgpt.com/?hints=search&q=",
    icon: <MessageCircle />,
  },
  {
    id: "cursor",
    name: "Cursor",
    url: "https://cursor.com/link/prompt?text=",
    icon: <MousePointer2 />,
  },
  {
    id: "scira",
    name: "Scira AI",
    url: "https://scira.ai/?q=",
    icon: <Search />,
  },
] as const;

export interface CopyPageMenuProps {
  markdown: string;
  markdownUrl: string;
  /** The page's source file on GitHub. */
  sourceUrl: string;
}

/** Copy page, and a menu with the page as Markdown, its source, and in an assistant. */
export function CopyPageMenu({
  markdown,
  markdownUrl,
  sourceUrl,
}: CopyPageMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isCopied, copy } = useCopyToClipboard();

  const items: MenuItem[] = [
    {
      id: "copy",
      icon: <Copy />,
      label: "Copy as Markdown",
      onSelect: () => void copy(markdown),
    },
    {
      id: "view",
      icon: <FileText />,
      label: "View as Markdown",
      onSelect: () => window.open(markdownUrl, "_blank", "noopener"),
    },
    {
      id: "github",
      icon: <FileCode />,
      label: "Open in GitHub",
      onSelect: () => window.open(sourceUrl, "_blank", "noopener"),
    },
    ...ASSISTANTS.map((assistant, index): MenuItem => ({
      id: assistant.id,
      separatorBefore: index === 0,
      groupLabel: "Ask about this page in",
      icon: assistant.icon,
      label: assistant.name,
      onSelect: () => openAssistant(assistant.url, markdownUrl),
    })),
  ];

  return (
    <div className="flex items-center">
      <Button
        variant="outline"
        tone="neutral"
        size="sm"
        onClick={() => void copy(markdown)}
        start={isCopied ? <Check /> : <Copy />}
        className="rounded-e-none bg-surface-raised"
      >
        {isCopied ? "Copied" : "Copy page"}
      </Button>
      <Menu
        label="More ways to use this page"
        open={isOpen}
        onOpenChange={setIsOpen}
        items={items}
        align="end"
        size="sm"
        trigger={
          <IconButton
            label="More ways to use this page"
            variant="outline"
            size="sm"
            className="-ms-px rounded-s-none bg-surface-raised"
          >
            <ChevronDown />
          </IconButton>
        }
      />
      <VisuallyHidden role="status">
        {isCopied ? "Page copied as Markdown" : ""}
      </VisuallyHidden>
    </div>
  );
}
