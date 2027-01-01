import { SITE_URL } from "@/lib/config";

export const toPageUrl = (path: string) =>
  `${SITE_URL}${path.endsWith("/") ? path : `${path}/`}`;
