/** A star count as the navbar shows it: 1.2k from a thousand up. */
export function formatStarCount(count: number): string {
  return count >= 1000
    ? `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`
    : String(count);
}
