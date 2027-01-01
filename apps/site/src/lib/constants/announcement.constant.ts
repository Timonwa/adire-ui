import { ROUTES } from "@/lib/config";

/** The news at the top of the home page. Change both when there's something new to point to. */
export const ANNOUNCEMENT = {
  text: "New: Build your own theme",
  href: ROUTES.site.builder,
} as const;
