import { Table, type TableProps } from "@/ui/base/table";

/** A table on a docs page, from Markdown or from the code: one frame, filled like a card and spaced from the text around it. */
export function DocsTable(props: TableProps) {
  return (
    /* The last column holds the prose; without a floor, unbreakable code in the
       first columns squeezes it to a word per line on a phone instead of scrolling. */
    <div className="not-prose my-6 [&_td:last-child]:min-w-48">
      <Table
        variant="outline"
        wrapperClassName="bg-surface-raised"
        {...props}
      />
    </div>
  );
}
