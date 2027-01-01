import { Code } from "@/ui/base/code";

/** A doc comment's text or a page's description, with its `backticked` spans drawn as inline code. */
export function DocText({ text }: { text: string }) {
  /* split with a capture group keeps each code span at an odd index. */
  const parts = text.split(/`([^`]+)`/);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? <Code key={index}>{part}</Code> : part,
      )}
    </>
  );
}
