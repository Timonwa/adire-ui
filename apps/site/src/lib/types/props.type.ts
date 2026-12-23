export interface PropDoc {
  name: string;
  type: string;
  defaultValue: string | null;
  required: boolean;
  description: string;
}

export type ExportKind =
  "component" | "function" | "context" | "constant" | "type";

export interface ExportDoc {
  name: string;
  kind: ExportKind;
  description: string;
}
