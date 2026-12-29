/* What a landing demo and the page around its frame both read: the page draws the copy and
   controls, the frame the component, so the two share these. Plain data, no components. */

/** Wraps spoken text in curly quotes, as the panels show it. */
export const quote = (text: string) => `“${text}”`;

export const ALERT_DIALOG_ORDER = "A-1042";

export const FIRST_TOAST_ORDER = 1041;

/** The toast a press of the button raises, by how many came before it. */
export const toastTitle = (count: number) =>
  `Order A-${FIRST_TOAST_ORDER + count} is ready`;

export type OrdersTableState = "results" | "filtered" | "empty" | "loading";

export const ORDERS_TABLE_STATES: { value: OrdersTableState; label: string }[] =
  [
    { value: "results", label: "Results" },
    { value: "filtered", label: "Filtered" },
    { value: "empty", label: "Empty" },
    { value: "loading", label: "Loading" },
  ];

export type FieldState = "idle" | "error" | "disabled";

export const FIELD_STATES: { value: FieldState; label: string }[] = [
  { value: "idle", label: "Default" },
  { value: "error", label: "Error" },
  { value: "disabled", label: "Disabled" },
];

export const FIELD_HINT = "We text when the cloth is ready.";
export const FIELD_ERROR = "Enter all 11 digits.";

export const FIELDS: Record<
  FieldState,
  { value: string; description: string; hears: string }
> = {
  idle: {
    value: "0803 123 4567",
    description: FIELD_HINT,
    hears: `Buyer's phone, edit text. ${FIELD_HINT}`,
  },
  error: {
    value: "0803 12",
    description: FIELD_HINT,
    hears: `Buyer's phone, invalid entry. ${FIELD_ERROR}`,
  },
  disabled: {
    value: "0803 123 4567",
    description: "Locked while the order is collected.",
    hears: "Buyer's phone, dimmed.",
  },
};

export const isFieldState = (value: unknown): value is FieldState =>
  typeof value === "string" && value in FIELDS;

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
    cloth: "Oniko, sewn",
    buyer: "Amaka Obi",
    collectBy: "2027-01-14",
    collectLabel: "Thu 14 Jan",
    status: "dyeing",
  },
  {
    id: "A-1047",
    cloth: "Alabere, deep blue",
    buyer: "Yemi Alade",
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
