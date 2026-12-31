"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn, highlightCode } from "@/lib/utils";
import type { CodeLang, HighlightedLine } from "@/lib/types";
import { CopyButton } from "@/ui/base/copy-button";

export type CodeTone = "light" | "dark";

/* A dark panel is a dark-mode island: Adire UI's dark tokens apply inside it in either mode. */
const CODE_TONES: Record<CodeTone, { frame: string; mode?: "dark" }> = {
  light: { frame: "border-border bg-surface-raised" },
  dark: { frame: "border-base-800 bg-base-950 text-base-50", mode: "dark" },
};

/* Lines are grid rows, so the newlines between them drop out and a highlighted line runs edge
   to edge in the success tint. Long lines wrap rather than scroll, so none runs under Copy. */
const CODE_TEXT =
  "shiki overflow-auto px-5 py-4 font-mono text-sm leading-6 whitespace-pre-wrap [overflow-wrap:anywhere] [&>code]:grid [&_.line]:min-h-[1lh] [&_.line.highlighted]:-mx-5 [&_.line.highlighted]:bg-success-soft [&_.line.highlighted]:px-5";

export interface CodeSurfaceProps extends ComponentProps<"div"> {
  tone?: CodeTone;
  /** Leaves off the border and corners, for a panel inside a frame that has its own. */
  bare?: boolean;
}

/** The surface under every code panel, for a panel that holds more than one `pre`, such as tabs. */
export function CodeSurface({
  tone = "light",
  bare = false,
  className,
  ...props
}: CodeSurfaceProps) {
  const toneStyle = CODE_TONES[tone];
  return (
    <div
      data-mode={toneStyle.mode}
      className={cn(
        "relative overflow-hidden",
        toneStyle.frame,
        !bare && "rounded-xl border",
        className,
      )}
      {...props}
    />
  );
}

export interface CodeFrameProps extends ComponentProps<"pre"> {
  /** The text Copy puts on the clipboard. */
  copyText: string;
  tone?: CodeTone;
  /** A file name shown in a bar above the code, with Copy beside it. */
  title?: string;
  /** Leaves off the border, corners and Copy, for a panel inside a frame that has its own. */
  bare?: boolean;
  hideCopy?: boolean;
  /** Classes for the frame around the `pre`; `className` goes on the `pre`. */
  frameClassName?: string;
}

/** The one frame every code panel on the site draws: tone, file bar, Copy, height cap and line tints. */
export function CodeFrame({
  copyText,
  tone = "light",
  title,
  bare = false,
  hideCopy = false,
  frameClassName,
  className,
  children,
  ...props
}: CodeFrameProps) {
  const showCopy = !bare && !hideCopy;
  return (
    <CodeSurface tone={tone} bare={bare} className={frameClassName}>
      {title && (
        <div
          className={cn(
            "flex items-center justify-between border-b border-border px-4 py-1.5",
            tone === "light" && "bg-bg-inset",
          )}
        >
          <span className="font-mono text-xs text-muted">{title}</span>
          {showCopy && (
            <CopyButton
              value={copyText}
              labels={{ copy: "Copy the code" }}
              variant="ghost"
              tone="neutral"
              size="xs"
            />
          )}
        </div>
      )}
      <pre
        className={cn(
          CODE_TEXT,
          /* Long code scrolls inside the panel rather than stretching the page. */
          "max-h-96",
          showCopy && !title && "pe-14",
          className,
        )}
        {...props}
      >
        {children}
      </pre>
      {showCopy && !title && (
        <CopyButton
          value={copyText}
          labels={{ copy: "Copy the code" }}
          variant="ghost"
          tone="neutral"
          size="xs"
          className="absolute end-2.5 top-2.5"
        />
      )}
    </CodeSurface>
  );
}

export interface CodePanelProps {
  code: string;
  lang?: CodeLang;
  /** Lines highlighted at build time; without them the panel highlights in the browser. */
  lines?: HighlightedLine[];
  tone?: CodeTone;
  /** Text before each line, such as "$" for a command. */
  prompt?: string;
  /** Leaves off the border, corners and Copy, for a panel inside a frame that has its own. */
  bare?: boolean;
  hideCopy?: boolean;
  className?: string;
}

function Lines({
  code,
  lines,
  prompt,
}: {
  code: string;
  lines: HighlightedLine[] | null;
  prompt?: string;
}) {
  /* Rows use the line markup Shiki writes for MDX code, so CodeFrame lays out both alike. */
  const mark = prompt ? (
    <span className="text-subtle select-none">{prompt} </span>
  ) : null;
  const rows: ReactNode[] = lines
    ? lines.map((line, index) => (
        <span key={index} className="line">
          {mark}
          {line.map((token, tokenIndex) => (
            <span key={tokenIndex} style={token.style}>
              {token.content}
            </span>
          ))}
        </span>
      ))
    : code.split("\n").map((line, index) => (
        <span key={index} className="line">
          {mark}
          {line}
        </span>
      ));
  return <code>{rows}</code>;
}

/** Code from a string, highlighted at build time or in the browser, drawn in CodeFrame. */
export function CodePanel({
  code,
  lang = "tsx",
  lines: prebuilt,
  tone = "light",
  prompt,
  bare = false,
  hideCopy = false,
  className,
}: CodePanelProps) {
  const [tokens, setTokens] = useState<{
    code: string;
    lines: HighlightedLine[];
  } | null>(null);

  useEffect(() => {
    /* A command reads as plain text after its prompt, as the design draws every one. */
    if (prebuilt || prompt) return;
    let isCurrent = true;
    void highlightCode(code, lang).then((lines) => {
      if (isCurrent) setTokens({ code, lines });
    });
    return () => {
      isCurrent = false;
    };
  }, [code, lang, prebuilt, prompt]);

  /* Highlighted tokens are shown only while they belong to the code on screen. */
  const lines = prebuilt ?? (tokens?.code === code ? tokens.lines : null);

  return (
    <CodeFrame
      copyText={code}
      tone={tone}
      bare={bare}
      hideCopy={hideCopy}
      frameClassName={className}
    >
      <Lines code={code} lines={lines} prompt={prompt} />
    </CodeFrame>
  );
}
