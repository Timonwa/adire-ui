/* What a landing demo and the page around its frame both read: the page draws the copy and
   controls, the frame the component, so the two share these. Plain data, no components. */

/** Wraps spoken text in curly quotes, as the panels show it. */
export const quote = (text: string) => `“${text}”`;

export type OrdersTableState = "results" | "filtered" | "empty" | "loading";

export const ORDERS_TABLE_STATES: { value: OrdersTableState; label: string }[] =
  [
    { value: "results", label: "Results" },
    { value: "filtered", label: "Filtered" },
    { value: "empty", label: "Empty" },
    { value: "loading", label: "Loading" },
  ];

export const COMBOBOX_LABEL = "Patterns";
export const COMBOBOX_DESCRIPTION = "Choose every pattern on the cloth.";

export const PATTERNS = [
  { value: "alabere", label: "Alabere" },
  { value: "eleko", label: "Eleko" },
  { value: "ibadandun", label: "Ibadandun" },
  { value: "olokun", label: "Olokun" },
  { value: "oniko", label: "Oniko" },
];

export const COMMAND_MENU_TRIGGER = "Open the command menu";

export const COMMANDS = [
  { value: "new-order", label: "Start a new order" },
  { value: "find-order", label: "Find an order" },
  { value: "ready", label: "Mark an order ready" },
  { value: "add-cloth", label: "Add a cloth" },
  { value: "price-tag", label: "Print a price tag" },
];

export type UploadState = "empty" | "added" | "rejected";

export const UPLOAD_STATES: { value: UploadState; label: string }[] = [
  { value: "empty", label: "Empty" },
  { value: "added", label: "Added" },
  { value: "rejected", label: "Too large" },
];

export const UPLOAD_LABEL = "Photos of the cloth";

export const UPLOAD_HEARS: Record<UploadState, string> = {
  empty: `${UPLOAD_LABEL}, file upload button. Images up to 2 MB each, 3 files at most`,
  added: "Remove eleko.jpg, button",
  rejected: "market-day.jpg is larger than 2 MB.",
};

export const isUploadState = (value: unknown): value is UploadState =>
  typeof value === "string" && value in UPLOAD_HEARS;

/** The seeds the style demo's card takes, in rem and px as the theme writes them. */
export interface StyleCardSeeds {
  radius: number;
  density: number;
  depth: number;
}

export type OrderStatus = "ready" | "dyeing";

export interface Order {
  id: string;
  cloth: string;
  buyer: string;
  collectBy: string;
  collectLabel: string;
  status: OrderStatus;
}

export const ORDERS: Order[] = [
  {
    id: "A-1041",
    cloth: "Alabere, two-tone",
    buyer: "Tunde Okafor",
    collectBy: "2027-01-08",
    collectLabel: "Fri 8 Jan",
    status: "ready",
  },
  {
    id: "A-1042",
    cloth: "Eleko, indigo",
    buyer: "Bisi Adeyemi",
    collectBy: "2027-01-09",
    collectLabel: "Sat 9 Jan",
    status: "dyeing",
  },
  {
    id: "A-1043",
    cloth: "Oniko, tied",
    buyer: "Ngozi Eze",
    collectBy: "2027-01-11",
    collectLabel: "Mon 11 Jan",
    status: "ready",
  },
  {
    id: "A-1044",
    cloth: "Alabere, indigo",
    buyer: "Kemi Balogun",
    collectBy: "2027-01-12",
    collectLabel: "Tue 12 Jan",
    status: "dyeing",
  },
  {
    id: "A-1045",
    cloth: "Eleko, starch",
    buyer: "Femi Ogunleye",
    collectBy: "2027-01-13",
    collectLabel: "Wed 13 Jan",
    status: "ready",
  },
  {
    id: "A-1046",
    cloth: "Alabere, sewn",
    buyer: "Amaka Obi",
    collectBy: "2027-01-14",
    collectLabel: "Thu 14 Jan",
    status: "dyeing",
  },
  {
    id: "A-1047",
    cloth: "Alabere, deep blue",
    buyer: "Yemi Adeleke",
    collectBy: "2027-01-15",
    collectLabel: "Fri 15 Jan",
    status: "ready",
  },
  {
    id: "A-1048",
    cloth: "Eleko, pale",
    buyer: "Chidi Nwosu",
    collectBy: "2027-01-16",
    collectLabel: "Sat 16 Jan",
    status: "dyeing",
  },
  {
    id: "A-1049",
    cloth: "Oniko, folded",
    buyer: "Sade Bello",
    collectBy: "2027-01-18",
    collectLabel: "Mon 18 Jan",
    status: "ready",
  },
];
