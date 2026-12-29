import type { ComponentType } from "react";
import { AlertDialogDemo } from "./AlertDialogDemo";
import { OrdersTableDemo } from "./OrdersTableDemo";
import { PhoneFieldDemo } from "./PhoneFieldDemo";
import {
  PlatformAccordionDemo,
  PlatformDialogDemo,
  PlatformPopoverDemo,
} from "./PlatformDemos";
import { ToastDemo } from "./ToastDemo";

/** The landing page's framed demos, by the name in their frame's address (`getDemoUrl`). */
export const HOME_DEMOS: Record<string, ComponentType> = {
  "components-table": OrdersTableDemo,
  "components-field": PhoneFieldDemo,
  "components-toast": ToastDemo,
  "components-dialog": AlertDialogDemo,
  "platform-dialog": PlatformDialogDemo,
  "platform-popover": PlatformPopoverDemo,
  "platform-accordion": PlatformAccordionDemo,
};
