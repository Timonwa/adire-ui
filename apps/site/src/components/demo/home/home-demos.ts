import type { ComponentType } from "react";
import { DialogDemo } from "./DialogDemo";
import { HeroButtonDemo } from "./HeroButtonDemo";
import { OrdersTableDemo } from "./OrdersTableDemo";
import { PhoneFieldDemo } from "./PhoneFieldDemo";
import {
  PlatformAccordionDemo,
  PlatformDialogDemo,
  PlatformPopoverDemo,
} from "./PlatformDemos";
import { StyleCardDemo } from "./StyleCardDemo";
import { ToastDemo } from "./ToastDemo";

/** The landing page's demos, by the name in their frame's address (`getExampleUrl`). */
export const HOME_DEMOS: Record<string, ComponentType> = {
  "hero-button": HeroButtonDemo,
  "style-card": StyleCardDemo,
  "components-table": OrdersTableDemo,
  "components-field": PhoneFieldDemo,
  "components-toast": ToastDemo,
  "components-dialog": DialogDemo,
  "platform-dialog": PlatformDialogDemo,
  "platform-popover": PlatformPopoverDemo,
  "platform-accordion": PlatformAccordionDemo,
};
