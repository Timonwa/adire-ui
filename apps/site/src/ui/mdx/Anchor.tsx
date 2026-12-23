import type { ComponentProps } from "react";
import { ExternalLink } from "@/ui/base/external-link";
import { Link } from "@/ui/base/link";

/** A link in the text: another site opens in a new tab, a page of this site through the router. */
export function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  if (/^https?:\/\//.test(href)) {
    return (
      <ExternalLink href={href} variant="primary" {...props}>
        {children}
      </ExternalLink>
    );
  }
  return (
    <Link href={href} variant="primary" {...props}>
      {children}
    </Link>
  );
}
