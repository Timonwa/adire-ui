export interface DiffLine {
  kind: " " | "-" | "+";
  line: string;
}

/* The longest common subsequence table; installed files are small enough for it. */
function lcsTable(a: string[], b: string[]): Uint32Array {
  const cols = b.length + 1;
  const table = new Uint32Array((a.length + 1) * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * cols + j] =
        a[i] === b[j]
          ? (table[(i + 1) * cols + j + 1] ?? 0) + 1
          : Math.max(
              table[(i + 1) * cols + j] ?? 0,
              table[i * cols + j + 1] ?? 0,
            );
    }
  }
  return table;
}

/** Line by line, what turns `a` into `b`. */
export function diffLines(a: string[], b: string[]): DiffLine[] {
  const cols = b.length + 1;
  const table = lcsTable(a, b);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: " ", line: a[i++] ?? "" });
      j++;
    } else if (
      (table[(i + 1) * cols + j] ?? 0) >= (table[i * cols + j + 1] ?? 0)
    ) {
      out.push({ kind: "-", line: a[i++] ?? "" });
    } else {
      out.push({ kind: "+", line: b[j++] ?? "" });
    }
  }
  while (i < a.length) out.push({ kind: "-", line: a[i++] ?? "" });
  while (j < b.length) out.push({ kind: "+", line: b[j++] ?? "" });
  return out;
}

/* For each line of `base`, the index of the line it matches in `other`, if it survived. */
function matches(base: string[], other: string[]): (number | undefined)[] {
  const map: (number | undefined)[] = Array.from({ length: base.length });
  let i = 0;
  let j = 0;
  for (const entry of diffLines(base, other)) {
    if (entry.kind === " ") map[i++] = j++;
    else if (entry.kind === "-") i++;
    else j++;
  }
  return map;
}

export interface MergeResult {
  content: string;
  conflicts: number;
}

const same = (a: string[], b: string[]) =>
  a.length === b.length && a.every((line, index) => line === b[index]);

/**
 * A three-way merge by lines, as `git merge-file` does it: changes on one side apply, and
 * a stretch both sides changed differently is written between conflict markers.
 */
export function mergeThreeWay(
  base: string,
  ours: string,
  theirs: string,
  labels: { ours: string; theirs: string },
): MergeResult {
  const o = base.split("\n");
  const a = ours.split("\n");
  const b = theirs.split("\n");
  const toA = matches(o, a);
  const toB = matches(o, b);
  const out: string[] = [];
  let conflicts = 0;
  let i = 0;
  let x = 0;
  let y = 0;
  while (i < o.length || x < a.length || y < b.length) {
    /* Lines all three keep in place. */
    while (i < o.length && toA[i] === x && toB[i] === y) {
      out.push(o[i] ?? "");
      i++;
      x++;
      y++;
    }
    if (i >= o.length && x >= a.length && y >= b.length) break;
    /* The next base line both sides kept ends the changed stretch. */
    let next = i;
    while (
      next < o.length &&
      (toA[next] === undefined || toB[next] === undefined)
    )
      next++;
    const endA = next < o.length ? (toA[next] ?? a.length) : a.length;
    const endB = next < o.length ? (toB[next] ?? b.length) : b.length;
    const baseChunk = o.slice(i, next);
    const chunkA = a.slice(x, endA);
    const chunkB = b.slice(y, endB);
    if (same(chunkA, baseChunk)) out.push(...chunkB);
    else if (same(chunkB, baseChunk) || same(chunkA, chunkB))
      out.push(...chunkA);
    else {
      conflicts++;
      out.push(
        `<<<<<<< ${labels.ours}`,
        ...chunkA,
        "=======",
        ...chunkB,
        `>>>>>>> ${labels.theirs}`,
      );
    }
    i = next;
    x = endA;
    y = endB;
  }
  return { content: out.join("\n"), conflicts };
}
