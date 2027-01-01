import { Suspense } from "react";
import { getBuilderSources, getRegistryVersion } from "@/lib/server";
import { BuilderTitle } from "./BuilderTitle";
import { ThemeBuilder } from "./ThemeBuilder";

/** The theme builder, with the theme and style files it composes from. */
export function BuilderPageContent() {
  return (
    /* The preset link is read from the address, which a static page only has in the browser. The
       title stands in until then, for crawlers that run no JavaScript. */
    <Suspense
      fallback={
        <div className="border-b border-border px-4 py-3 md:px-6">
          <BuilderTitle />
        </div>
      }
    >
      <ThemeBuilder
        sources={getBuilderSources()}
        version={getRegistryVersion()}
      />
    </Suspense>
  );
}
