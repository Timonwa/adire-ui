import { BASE_THUMBNAILS } from "./base-thumbnails";
import { COMPONENTS_THUMBNAILS } from "./components-thumbnails";
import { Canvas } from "./thumbnail-shapes";
import { UTILITIES_THUMBNAILS } from "./utilities-thumbnails";

const THUMBNAILS = {
  ...BASE_THUMBNAILS,
  ...COMPONENTS_THUMBNAILS,
  ...UTILITIES_THUMBNAILS,
};

/** A component's or utility's drawing on its overview page, in the theme's colors; a new component draws nothing until it has one. */
export function ComponentThumbnail({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const drawing = THUMBNAILS[name];
  if (!drawing) return null;
  return <Canvas className={className}>{drawing}</Canvas>;
}
