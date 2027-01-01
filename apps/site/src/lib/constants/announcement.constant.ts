import { ROUTES } from "@/lib/config";

/** The news at the top of the home page. Change it all when there's something new to point to. */
export const ANNOUNCEMENT = {
  text: "Build your own theme",
  href: ROUTES.site.builder,
  /** The theme builder's color presets to show as dots; leave it empty for none. */
  presets: ["violet", "orange", "teal"],
} as const;
