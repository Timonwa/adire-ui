"use client";

import { useEffect, useState } from "react";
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
import { Menu, type MenuAction } from "@/ui/components/menu";

function MenuLine({ title, detail }: { title: string; detail: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-medium text-heading">{title}</span>
      <span className="text-xs text-muted">{detail}</span>
    </span>
  );
}

function openAssistant(base: string) {
  const prompt = `Read ${window.location.href} and answer my questions about it.`;
  window.open(`${base}${encodeURIComponent(prompt)}`, "_blank", "noopener");
}

/* Each assistant opens with the page's address and a question about it. */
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
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setIsCopied(true);
  }

  const actions: MenuAction[] = [
    {
      id: "copy",
      icon: <Copy />,
      label: (
        <MenuLine
          title="Copy as Markdown"
          detail="For pasting into a chat or a note"
        />
      ),
      onSelect: () => void copy(),
    },
    {
      id: "view",
      icon: <FileText />,
      label: (
        <MenuLine
          title="View as Markdown"
          detail="The plain text, in a new tab"
        />
      ),
      onSelect: () => window.open(markdownUrl, "_blank", "noopener"),
    },
    {
      id: "github",
      icon: <FileCode />,
      label: (
        <MenuLine title="Open in GitHub" detail="This page's source file" />
      ),
      onSelect: () => window.open(sourceUrl, "_blank", "noopener"),
    },
    ...ASSISTANTS.map((assistant, index): MenuAction => ({
      id: assistant.id,
      separatorBefore: index === 0,
      groupLabel: "Ask about this page in",
      icon: assistant.icon,
      label: (
        <MenuLine
          title={assistant.name}
          detail={`Ask ${assistant.name} about this page`}
        />
      ),
      onSelect: () => openAssistant(assistant.url),
    })),
  ];

  return (
    <div className="flex items-center">
      <Button
        variant="outline"
        tone="neutral"
        size="sm"
        onClick={() => void copy()}
        start={isCopied ? <Check /> : <Copy />}
        className="rounded-e-none bg-surface-raised"
      >
        {isCopied ? "Copied" : "Copy page"}
      </Button>
      <Menu
        label="More ways to use this page"
        open={isOpen}
        onOpenChange={setIsOpen}
        actions={actions}
        align="end"
        size="sm"
        trigger={
          <IconButton
            label="More ways to use this page"
            variant="outline"
            tone="neutral"
            size="sm"
            className="-ms-px rounded-s-none bg-surface-raised"
          >
            <ChevronDown />
          </IconButton>
        }
      />
      <span role="status" className="sr-only">
        {isCopied ? "Page copied as Markdown" : ""}
      </span>
    </div>
  );
}
