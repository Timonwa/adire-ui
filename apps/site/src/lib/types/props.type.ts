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

export interface ExportDoc {
  name: string;
  kind: ExportKind;
  description: string;
}
