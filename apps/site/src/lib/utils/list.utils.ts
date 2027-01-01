/** What goes before an item in a list read as a sentence: "A and B", "A, B, and C". */
export function getListSeparator(index: number, count: number): string {
  if (index === 0) return "";
  if (count === 2) return " and ";
  return index === count - 1 ? ", and " : ", ";
}
