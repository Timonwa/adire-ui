import "client-only";
import { toModule, type StoryModule } from "./module.utils";
import type { Tier } from "@/lib/types";

const modules = new Map<string, Promise<StoryModule>>();

/** A component's stories file, loaded once and kept, so `use()` reads the same promise each render. */
export function loadStoryModule(
  tier: Tier,
  name: string,
): Promise<StoryModule> {
  const key = `${tier}/${name}`;
  let loading = modules.get(key);
  if (!loading) {
    /* One pattern over the installed stories in src/ui, so the bundler builds each file it may load. */
    loading = import(`../../../ui/${tier}/${name}.stories.tsx`).then(
      (loaded: unknown) => toModule(loaded),
    );
    modules.set(key, loading);
  }
  return loading;
}
