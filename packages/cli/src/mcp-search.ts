import type { RegistryIndexItem } from "./registry.js";

/* Words that say nothing about which component is meant. */
const IGNORED = new Set(
  "a an and any as at be before by can component components do for from has have how i in into is it its me my need of on or react show so some something that the their them then to ui use want when where which with you your".split(
    " ",
  ),
);

/* "tables" and "table" are one word here, as are "sorting" and "sort", and "messages" and "message". */
const stem = (word: string): string =>
  word.replace(/(?<=.{3})(ings?|ed|es|e|(?<!s)s)$/, "");

const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

type Searchable = Pick<
  RegistryIndexItem,
  "name" | "title" | "description" | "meta"
>;

/** How well an item answers the words searched for; 0 when it doesn't. */
function score(item: Searchable, words: string[]): number {
  const name = wordsOf(item.name).map(stem);
  const text = new Set(wordsOf(`${item.title} ${item.description}`).map(stem));
  const keywords = (item.meta?.keywords ?? []).map(stem);
  let total = 0;
  let matched = 0;
  for (const word of words) {
    const place = keywords.indexOf(word);
    const points = Math.max(
      name.includes(word) ? 10 : 0,
      place === -1 ? 0 : Math.max(9 - place, 4),
      name.some((part) => part.startsWith(word)) ? 6 : 0,
      text.has(word) ? 3 : 0,
      word.length > 3 && [...text].some((part) => part.startsWith(word))
        ? 1
        : 0,
    );
    if (points > 0) matched++;
    total += points;
  }
  /* Half the words must fit, so one common word doesn't bring in everything that mentions it. */
  return matched * 2 >= words.length
    ? (total * matched) / words.length + (name.length === matched ? 1 : 0)
    : 0;
}

/* Enough to choose from without listing the whole library again. */
const MOST = 12;

/** The items that fit a search in everyday words, the best first. */
export function searchItems<T extends Searchable>(
  items: T[],
  query: string,
): T[] {
  const all = wordsOf(query);
  const kept = all.filter((word) => !IGNORED.has(word));
  const words = [...new Set((kept.length > 0 ? kept : all).map(stem))];
  if (words.length === 0) return [];
  return items
    .map((item) => ({ item, points: score(item, words) }))
    .filter(({ points }) => points > 0)
    .sort(
      (a, b) => b.points - a.points || a.item.name.localeCompare(b.item.name),
    )
    .slice(0, MOST)
    .map(({ item }) => item);
}
