import type { ComponentProps } from "react";

export type HeadingLevel = "h2" | "h3" | "h4";

export interface HeadingProps extends ComponentProps<"h2"> {
  as: HeadingLevel;
}

/** A section heading that links to itself, so a section can be shared; rehype-slug gives the id. */
export function Heading({ as: Tag, id, children, ...props }: HeadingProps) {
  return (
    <Tag id={id} className="scroll-mt-32" {...props}>
      {id ? (
        <a
          href={`#${id}`}
          className="text-inherit no-underline hover:underline"
        >
          {children}
        </a>
      ) : (
        children
      )}
    </Tag>
  );
}
