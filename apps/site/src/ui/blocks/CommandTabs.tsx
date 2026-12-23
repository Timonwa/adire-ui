"use client";

import { useState } from "react";
import { Tabs } from "@/ui/components/tabs";
import { CodePanel } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/components/docs";

const RUNNERS = [
  { value: "npm", label: "npm", run: "npx" },
  { value: "pnpm", label: "pnpm", run: "pnpm dlx" },
  { value: "yarn", label: "Yarn", run: "yarn dlx" },
  { value: "bun", label: "Bun", run: "bunx" },
] as const;

/** One `adire` command in a dark panel, with a tab for each package manager's way of running it. */
export function CommandTabs({ command }: { command: string }) {
  const [selected, setSelected] = useState<string>(RUNNERS[0].value);
  const runner =
    RUNNERS.find((candidate) => candidate.value === selected) ?? RUNNERS[0];
  return (
    /* A dark-mode island, so the tabs and the copy button take dark tokens on the dark panel. */
    <div
      data-mode="dark"
      className="overflow-hidden rounded-xl border border-base-800 bg-base-950 text-base-50"
    >
      <Tabs
        label="Package manager"
        size="xs"
        value={selected}
        onValueChange={setSelected}
        listClassName="gap-0.5 px-2 pt-2 sm:gap-1"
        /* The design's filled tabs for a dark command panel, over Tabs' underline. */
        className="[&_[role=tab]]:mb-0 [&_[role=tab]]:border-b-0 [&_[role=tab]]:px-3 [&_[role=tab]]:py-1.5 [&_[role=tab]]:font-normal [&_[role=tab]]:text-base-400 [&_[role=tab][aria-selected=true]]:bg-base-900 [&_[role=tab][aria-selected=true]]:text-base-50 [&_[role=tablist]]:border-b-0 [&>[data-slot=tabs-panel]]:p-0"
        actions={<CopyButton text={`${runner.run} adire ${command}`} />}
        items={RUNNERS.map((item) => ({
          value: item.value,
          label: item.label,
          content: (
            <CodePanel
              code={`${item.run} adire ${command}`}
              lang="bash"
              prompt="$"
              tone="dark"
              bare
            />
          ),
        }))}
      />
    </div>
  );
}
