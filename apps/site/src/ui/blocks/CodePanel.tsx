"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { CODE_THEME_OPTIONS } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { CodeLang, HighlightedLine } from "@/lib/types";
import { CopyButton } from "@/ui/components/docs";

/* The same theme the MDX code blocks use, so highlighted code matches across the site. */
async function highlight(
  code: string,
  lang: CodeLang,
): Promise<HighlightedLine[]> {
  const { codeToTokens, createCssVariablesTheme } = await import("shiki");
  const { tokens } = await codeToTokens(code, {
    lang,
    theme: createCssVariablesTheme(CODE_THEME_OPTIONS),
  });
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      style: { ...token.htmlStyle },
    })),
  );
}

export type CodeTone = "light" | "dark";

/* A dark panel is a dark-mode island: Adire's dark tokens apply inside it in either mode. */
const CODE_TONES: Record<CodeTone, { frame: string; mode?: "dark" }> = {
  light: { frame: "border-border bg-surface-raised" },
  dark: { frame: "border-base-800 bg-base-950 text-base-50", mode: "dark" },
};

/* Lines are grid rows, so the newlines between them drop out and a highlighted line can run
   edge to edge in the success tint, past a long line's scroll, as the design's added lines do. */
const CODE_TEXT =
  "shiki overflow-auto px-5 py-4 font-mono text-[0.8125rem] leading-6 [&>code]:grid [&>code]:w-max [&>code]:min-w-full [&_.line]:min-h-[1lh] [&_.line.highlighted]:-mx-5 [&_.line.highlighted]:bg-success-soft [&_.line.highlighted]:px-5";

export interface CodeFrameProps extends ComponentProps<"pre"> {
  /** The text Copy puts on the clipboard. */
  copyText: string;
  tone?: CodeTone;
  /** A file name shown in a bar above the code, with Copy beside it. */
  title?: string;
  /** A fixed height, for the playground, where the code mustn't move the page as it changes. */
  heightClass?: string;
  /** Leaves off the border, corners and Copy, for a panel inside a frame that has its own. */
  bare?: boolean;
  /** Classes for the frame around the `pre`; `className` goes on the `pre`. */
  frameClassName?: string;
}

/** The one frame every code panel on the site draws: tone, file bar, Copy, height cap and line tints. */
export function CodeFrame({
  copyText,
  tone = "light",
  title,
  heightClass,
  bare = false,
  frameClassName,
  className,
  children,
  ...props
}: CodeFrameProps) {
  const toneStyle = CODE_TONES[tone];
  const showCopy = !bare;
  return (
    <div
      data-mode={toneStyle.mode}
      className={cn(
        "relative overflow-hidden",
        toneStyle.frame,
        !bare && "rounded-xl border",
        frameClassName,
      )}
    >
      {title && (
        <div className="flex items-center justify-between border-b border-border px-4 py-1.5">
          <span className="font-mono text-xs text-muted">{title}</span>
          {showCopy && <CopyButton text={copyText} />}
        </div>
      )}
      <pre
        className={cn(
          CODE_TEXT,
          /* Long code scrolls inside the panel rather than stretching the page. */
          !heightClass && "max-h-96",
          showCopy && !title && "pe-20",
          heightClass,
          className,
        )}
        {...props}
      >
        {children}
      </pre>
      {showCopy && !title && (
        <CopyButton text={copyText} className="absolute end-2.5 top-2.5" />
      )}
    </div>
  );
}

export interface CodePanelProps {
  code: string;
  lang?: CodeLang;
  /** Lines highlighted at build time; without them the panel highlights in the browser. */
  lines?: HighlightedLine[];
  tone?: CodeTone;
  /** A file name shown in a bar above the code. */
  title?: string;
  /** Text before each line, such as "$" for a command. */
  prompt?: string;
  /** Line numbers, from 1, drawn as added in the success tint. */
  added?: number[];
  /** A fixed height, for the playground, where the code mustn't move the page as it changes. */
  heightClass?: string;
  /** Leaves off the border, corners and Copy, for a panel inside a frame that has its own. */
  bare?: boolean;
  className?: string;
}

function Lines({
  code,
  lines,
  prompt,
  added = [],
}: {
  code: string;
  lines: HighlightedLine[] | null;
  prompt?: string;
  added?: number[];
}) {
  /* The same line markup Shiki writes for MDX code, so CodeFrame tints both alike. */
  const rowClass = (index: number) =>
    cn("line", added.includes(index + 1) && "highlighted");
  const mark = prompt ? (
    <span className="text-subtle select-none">{prompt} </span>
  ) : null;
  const rows: ReactNode[] = lines
    ? lines.map((line, index) => (
        <span key={index} className={rowClass(index)}>
          {mark}
          {line.map((token, tokenIndex) => (
            <span key={tokenIndex} style={token.style}>
              {token.content}
            </span>
          ))}
        </span>
      ))
    : code.split("\n").map((line, index) => (
        <span key={index} className={rowClass(index)}>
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
  title,
  prompt,
  added,
  heightClass,
  bare = false,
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
    void highlight(code, lang).then((lines) => {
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
      title={title}
      heightClass={heightClass}
      bare={bare}
      frameClassName={className}
    >
      <Lines code={code} lines={lines} prompt={prompt} added={added} />
    </CodeFrame>
  );
}
