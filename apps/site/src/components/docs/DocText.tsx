/** A doc comment's text, with its `backticked` spans drawn as inline code. */
export function DocText({ text }: { text: string }) {
  /* split with a capture group keeps each code span at an odd index. */
  const parts = text.split(/`([^`]+)`/);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? <code key={index}>{part}</code> : part,
      )}
    </>
  );
}
