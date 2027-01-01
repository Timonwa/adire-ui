/** The word with its first letter in upper case, such as "soft" to "Soft". */
export function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
