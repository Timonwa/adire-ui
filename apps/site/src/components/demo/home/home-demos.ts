import type { ComponentType } from "react";
import { CommandMenuDemo } from "./CommandMenuDemo";
import { OrdersTableDemo } from "./OrdersTableDemo";
import { PatternsComboboxDemo } from "./PatternsComboboxDemo";
import { PhotoUploadDemo } from "./PhotoUploadDemo";

/** The landing page's framed demos, by the name in their frame's address (`getDemoUrl`). */
export const HOME_DEMOS: Record<string, ComponentType> = {
  "components-table": OrdersTableDemo,
  "components-combobox": PatternsComboboxDemo,
  "components-command-menu": CommandMenuDemo,
  "components-file-upload": PhotoUploadDemo,
};
