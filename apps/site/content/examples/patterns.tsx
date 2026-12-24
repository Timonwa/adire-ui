import type { DataColumn } from "@/ui/components/data-table";

export type Pattern = {
  id: string;
  name: string;
  dyer: string;
  market: "Abeokuta" | "Ibadan" | "Lagos";
  price: number;
};

export const patterns: Pattern[] = [
  {
    id: "1",
    name: "Olokun",
    dyer: "Abeke Odunsi",
    market: "Abeokuta",
    price: 24000,
  },
  {
    id: "2",
    name: "Ibadandun",
    dyer: "Morenike Ajayi",
    market: "Ibadan",
    price: 18500,
  },
  {
    id: "3",
    name: "Eleko",
    dyer: "Titilayo Bankole",
    market: "Lagos",
    price: 12000,
  },
  {
    id: "4",
    name: "Alabere",
    dyer: "Folake Adigun",
    market: "Abeokuta",
    price: 9500,
  },
  {
    id: "5",
    name: "Oniko",
    dyer: "Yewande Olaleye",
    market: "Ibadan",
    price: 7000,
  },
  {
    id: "6",
    name: "Etu",
    dyer: "Ronke Oyebode",
    market: "Lagos",
    price: 15000,
  },
];

/* A fixed locale, so the server and every reader's browser write the same price. */
const naira = new Intl.NumberFormat("en-NG", {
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
