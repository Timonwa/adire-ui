/* The iframe's width at each preview size; desktop fills the stage. */
export const PREVIEW_WIDTHS = {
  desktop: "w-full",
  tablet: "w-full max-w-[768px]",
  phone: "w-full max-w-[390px]",
} as const;
export type PreviewWidth = keyof typeof PREVIEW_WIDTHS;
export type PreviewMode = "light" | "dark";

export function isPreviewWidth(value: string): value is PreviewWidth {
  return value in PREVIEW_WIDTHS;
}
