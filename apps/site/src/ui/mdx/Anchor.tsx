import type { ComponentProps } from "react";
import { Link } from "@/ui/base/link";

/** A link in the text: another site opens in a new tab, a page of this site through the router. */
export function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  if (/^https?:\/\//.test(href)) {
    return (
      <Link external href={href} variant="underline" {...props}>
        {children}
      </Link>
    );
  }
  return (
    <Link href={href} variant="underline" {...props}>
      {children}
    </Link>
  );
}
