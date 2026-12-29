import type { DataColumn } from "@/ui/composites/data-table";
import {
  getFilterValues,
  type PagedListParams,
} from "@/ui/composites/list-controls";

export type Pattern = {
  id: string;
  name: string;
  dyer: string;
  market: "Abeokuta" | "Ibadan" | "Lagos";
  price: number;
  stock: number;
};

export const patterns: Pattern[] = [
  {
    id: "p1",
    name: "Moon and stars",
    dyer: "Ada Lovelace",
    market: "Abeokuta",
    price: 24000,
    stock: 6,
  },
  {
    id: "p2",
    name: "Stitched waves",
    dyer: "Grace Hopper",
    market: "Ibadan",
    price: 18500,
    stock: 0,
  },
  {
    id: "p3",
    name: "Folded squares",
    dyer: "Katherine Johnson",
    market: "Lagos",
    price: 12000,
    stock: 9,
  },
  {
    id: "p4",
    name: "Indigo dots",
    dyer: "Annie Easley",
    market: "Abeokuta",
    price: 9500,
    stock: 14,
  },
  {
    id: "p5",
    name: "Palm leaves",
    dyer: "Dorothy Vaughan",
    market: "Ibadan",
    price: 21000,
    stock: 3,
  },
  {
    id: "p6",
    name: "River lines",
    dyer: "Mary Jackson",
    market: "Lagos",
    price: 15000,
    stock: 0,
  },
  {
    id: "p7",
    name: "Market stripes",
    dyer: "Ada Lovelace",
    market: "Lagos",
    price: 8000,
    stock: 22,
  },
  {
    id: "p8",
    name: "Sun circles",
    dyer: "Grace Hopper",
    market: "Abeokuta",
    price: 17500,
    stock: 5,
  },
  {
    id: "p9",
    name: "Tied rings",
    dyer: "Katherine Johnson",
    market: "Ibadan",
    price: 11000,
    stock: 11,
  },
  {
    id: "p10",
    name: "Wax birds",
    dyer: "Annie Easley",
    market: "Lagos",
    price: 26000,
    stock: 2,
  },
  {
    id: "p11",
    name: "Starch grid",
    dyer: "Dorothy Vaughan",
    market: "Abeokuta",
    price: 13500,
    stock: 8,
  },
  {
    id: "p12",
    name: "Night sky",
    dyer: "Mary Jackson",
    market: "Ibadan",
    price: 30000,
    stock: 1,
  },
];

/* A fixed locale, so the server and every reader's browser write the same price. */
export const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export const columns: DataColumn<Pattern>[] = [
  {
    id: "name",
    header: "Pattern",
    cell: (pattern) => pattern.name,
    rowHeader: true,
  },
  { id: "dyer", header: "Dyer", cell: (pattern) => pattern.dyer },
  { id: "market", header: "Market", cell: (pattern) => pattern.market },
  {
    id: "price",
    header: "Price",
    cell: (pattern) => naira.format(pattern.price),
    align: "end",
  },
];

/* Stands in for the app's own fetch, so the list examples show only the table's side. */
export function queryPatterns({
  search,
  filters,
  sortBy,
  sortOrder,
  page,
  pageSize,
}: PagedListParams) {
  const markets = getFilterValues(filters, "market");
  const matched = patterns.filter(
    (pattern) =>
      pattern.name.toLowerCase().includes(search.toLowerCase()) &&
      (markets.length === 0 || markets.includes(pattern.market)),
  );
  const direction = sortOrder === "asc" ? 1 : -1;
  const sorted = [...matched].sort((a, b) =>
    sortBy === "price"
      ? (a.price - b.price) * direction
      : a.name.localeCompare(b.name) * direction,
  );
  return {
    rows: sorted.slice((page - 1) * pageSize, page * pageSize),
    totalCount: matched.length,
  };
}
