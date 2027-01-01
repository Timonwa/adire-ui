import type { PropDoc } from "@/lib/types";

export interface PropsElement {
  /** The element whose props the component also takes; undefined when it renders several. */
  element: string | undefined;
  /** Whether it becomes an `<a>` when it has an `href`. */
  isLink: boolean;
}

/** The element a component passes its other props to, as the props table's lead names it. */
export function getPropsElement(
  props: PropDoc[],
  elements: string[],
): PropsElement {
  /* One element, or an element that becomes a link with `href`; anything else stays general. */
  const [first, second] = elements;
  const isLink =
    elements.length === 2 &&
    second === "a" &&
    props.some((prop) => prop.name === "href");
  return {
    element: elements.length === 1 || isLink ? first : undefined,
    isLink,
  };
}
