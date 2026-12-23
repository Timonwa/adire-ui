import type { ComponentProps } from "react";

/* A brand mark Lucide doesn't carry; every other icon on the site comes from lucide-react. */
export const XMark = (props: ComponentProps<"svg">) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M17.8 2h3.4l-7.4 8.5L22.5 22h-6.8l-5.3-7-6.1 7H.9l7.9-9.1L.5 2h7l4.8 6.4L17.8 2Zm-1.2 18h1.9L6.5 3.9h-2L16.6 20Z" />
  </svg>
);
