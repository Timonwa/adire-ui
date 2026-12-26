import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { CodeFrame, CodePanel } from "@/ui/blocks/CodePanel";
import { CommandTabs } from "@/ui/blocks/CommandTabs";

const SHELLS = new Set(["bash", "sh", "shell", "zsh"]);

/* The code without its highlighting, read from the elements so Copy has it on the first render. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children);
  return Children.toArray(node).map(textOf).join("");
}

/* A fence Shiki didn't mark still names its language on the `code` inside. */
function languageOf(language: string | undefined, children: ReactNode) {
  if (language) return language;
  if (!isValidElement<{ className?: string }>(children)) return "";
  return children.props.className?.match(/\blanguage-(\S+)/)?.[1] ?? "";
}

export interface CodeBlockProps extends ComponentProps<"pre"> {
  "data-language"?: string;
  "data-title"?: string;
}

/** Every fenced code block: commands dark, `npx adire-ui` with package-manager tabs, files light with their name. */
export function CodeBlock({
  "data-language": dataLanguage,
  "data-title": title,
  children,
  ...props
}: CodeBlockProps) {
  const language = languageOf(dataLanguage, children);
  const text = textOf(children).replace(/\n$/, "");
  const isShell = SHELLS.has(language);
  const isOneLine = !text.includes("\n");

  /* `sh` is a command shown on its own, as the design's plain dark block draws it. */
  if (language === "sh" && isOneLine) {
    return (
      <CodePanel
        code={text.trim()}
        lang="bash"
        prompt="$"
        tone="dark"
        hideCopy
        className="not-prose"
      />
    );
  }

  /* One `npx adire-ui` command gets a tab for each package manager. */
  const command =
    isShell && isOneLine && text.trim().match(/^npx adire-ui (.+)$/);
  if (command && command[1]) {
    return (
      <div className="not-prose">
        <CommandTabs command={command[1]} />
      </div>
    );
  }

  return (
    <CodeFrame
      {...props}
      data-language={language || undefined}
      copyText={text}
      tone={isShell ? "dark" : "light"}
      title={title}
      frameClassName="not-prose"
      className={cn(
        props.className,
        /* Commands read as plain light text, as the design draws them; Shiki's token colors are
           the page's roles, so they're overridden on the dark panel. */
        isShell && "!bg-transparent !text-base-50 [&_.line_span]:!text-inherit",
      )}
    >
      {children}
    </CodeFrame>
  );
}
