import { Suspense } from "react";
import { getBuilderSources, getRegistryVersion } from "@/lib/server";
import { ThemeBuilder } from "./ThemeBuilder";

/** The theme builder, with the theme and style files it composes from. */
export function BuilderPageContent() {
  return (
    /* The preset link is read from the address, which a static page only has in the browser. */
    <Suspense>
      <ThemeBuilder
        sources={getBuilderSources()}
        version={getRegistryVersion()}
      />
    </Suspense>
  );
}
