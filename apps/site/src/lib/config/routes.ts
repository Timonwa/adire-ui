import type { Route } from "next";

/* Infers the literal address, so typed routes checks it against the app's real routes. */
const route = <T extends string>(path: Route<T>) => path;

/**
 * The fixed pages code links to from many places. Docs pages aren't listed: each one's
 * address comes from its file under content/docs, and the sidebar from their meta.json files.
 */
export const ROUTES = {
  site: {
    home: route("/"),
    builder: route("/builder"),
    changelog: route("/changelog"),
  },
  docs: {
    root: route("/docs/"),
    installation: route("/docs/get-started/installation"),
    components: route("/docs/components"),
  },
} as const;
