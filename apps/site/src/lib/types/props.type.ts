export interface PropDoc {
  name: string;
  type: string;
  defaultValue: string | null;
  required: boolean;
  description: string;
}

export type ExportKind =
  "component" | "function" | "context" | "constant" | "type";

/** One part a page can style through its `data-slot`, read from the component's markup. */
export interface SlotDoc {
  slot: string;
  /** The tags the slot sits on, such as `<thead>`, or `Link or <button>` for one that varies. */
  element: string;
  /** The comment written just above the `data-slot` attribute, if any. */
  description: string;
}

/** One field of an exported interface or object type, as the reference lists it. */
export interface ExportMember {
  name: string;
  type: string;
  optional: boolean;
  defaultValue: string | null;
  description: string;
}

/** What an export looks like: an object type's fields, or its definition as code. */
export type ExportShape =
  { kind: "members"; members: ExportMember[] } | { kind: "code"; code: string };

export interface ExportDoc {
  name: string;
  kind: ExportKind;
  description: string;
  /** Null for a component, whose props table already shows its shape. */
  shape: ExportShape | null;
}
