/* Lists the doc comments that differ between a Firebase twin and its regular file, for a
   person to judge: some differ on purpose, such as the paging props. Reports only and
   always exits 0; run it by hand with `pnpm check:twins`, never in CI. */

import { readFileSync } from "node:fs";
import ts from "typescript";

const SRC = "packages/registry/src/components";
const PAIRS = [
  ["data-table", "data-table-firebase"],
  ["data-grid", "data-grid-firebase"],
  ["pagination", "pagination-firebase"],
  ["paged-shared", "paged-firebase-shared"],
];

/* Every doc comment in a file, keyed by where it sits: `DataTableBaseProps.caption`, `DataTable`. */
function docComments(path) {
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const comments = new Map();
  const visit = (node, owner) => {
    const name =
      node.name && ts.isIdentifier(node.name) ? node.name.text : undefined;
    const key = name ? (owner ? `${owner}.${name}` : name) : undefined;
    const doc = ts
      .getJSDocCommentsAndTags(node)
      .filter(ts.isJSDoc)
      .map((jsDoc) => jsDoc.getText(source).replace(/\s+/g, " "))
      .join(" ");
    if (key && doc) comments.set(key, doc);
    const isOwner =
      ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
    ts.forEachChild(node, (child) => visit(child, isOwner ? name : owner));
  };
  visit(source, undefined);
  return comments;
}

let differences = 0;
for (const [regular, twin] of PAIRS) {
  const a = docComments(`${SRC}/${regular}.tsx`);
  const b = docComments(`${SRC}/${twin}.tsx`);
  for (const [key, text] of a) {
    if (!b.has(key) || b.get(key) === text) continue;
    differences += 1;
    console.log(`${regular} / ${twin}: ${key}`);
    console.log(`  regular: ${text}`);
    console.log(`  twin:    ${b.get(key)}\n`);
  }
}
console.log(
  differences === 0
    ? "Every doc comment the twins share matches."
    : `${differences} doc comments differ. Some differ on purpose; check each.`,
);
