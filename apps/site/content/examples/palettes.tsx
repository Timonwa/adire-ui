import { Badge } from "@/ui/base/badge";
import type { DataColumn } from "@/ui/components/data-table";

export type Palette = {
  id: string;
  name: string;
  author: string;
  installs: number;
  status: "published" | "draft" | "archived";
};

export const palettes: Palette[] = [
  {
    id: "1",
    name: "Indigo Wax",
    author: "Ada Lovelace",
    installs: 24000,
    status: "published",
  },
  {
    id: "2",
    name: "Resist",
    author: "Grace Hopper",
    installs: 8500,
    status: "draft",
  },
  {
    id: "3",
    name: "Kampala",
    author: "Katherine Johnson",
    installs: 15200,
    status: "published",
  },
  {
    id: "4",
    name: "Starch",
    author: "Annie Easley",
    installs: 3000,
    status: "archived",
  },
];

export const columns: DataColumn<Palette>[] = [
  {
    id: "name",
    header: "Palette",
    cell: (palette) => palette.name,
    rowHeader: true,
  },
  { id: "author", header: "Author", cell: (palette) => palette.author },
  {
    id: "installs",
    header: "Installs",
    cell: (palette) => palette.installs.toLocaleString(),
    align: "end",
  },
  {
    id: "status",
    header: "Status",
    cell: (palette) => <Badge>{palette.status}</Badge>,
  },
];
