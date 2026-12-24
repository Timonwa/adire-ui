"use client";

import { useState } from "react";
import { Tabs } from "@/ui/components/tabs";
import { CodePanel, CodeSurface } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/components/docs";
import {
  PACKAGE_MANAGERS,
  PACKAGE_RUNNERS,
  isPackageManager,
  type PackageManager,
} from "@/lib/constants";

/** One `adire` command in a dark panel, with a tab for each package manager's way of running it. */
export function CommandTabs({ command }: { command: string }) {
  const [selected, setSelected] = useState<PackageManager>("npm");
  const commandFor = (manager: PackageManager) =>
    `${PACKAGE_RUNNERS[manager].run} adire ${command}`;
  return (
    /* A dark-mode island, so the tabs and the copy button take dark tokens on the dark panel. */
    <CodeSurface tone="dark">
      <Tabs
        label="Package manager"
        size="xs"
        value={selected}
        onValueChange={(value) => isPackageManager(value) && setSelected(value)}
        listClassName="gap-0.5 px-2 pt-2 sm:gap-1"
        /* The design's filled tabs for a dark command panel, over Tabs' underline. */
        className="[&_[role=tab]]:mb-0 [&_[role=tab]]:border-b-0 [&_[role=tab]]:px-3 [&_[role=tab]]:py-1.5 [&_[role=tab]]:font-normal [&_[role=tab]]:text-base-400 [&_[role=tab][aria-selected=true]]:bg-base-900 [&_[role=tab][aria-selected=true]]:text-base-50 [&_[role=tablist]]:border-b-0 [&>[data-slot=tabs-panel]]:p-0"
        actions={<CopyButton text={commandFor(selected)} />}
        items={PACKAGE_MANAGERS.map((manager) => ({
          value: manager,
          label: PACKAGE_RUNNERS[manager].label,
          content: (
            <CodePanel
              code={commandFor(manager)}
              lang="bash"
              prompt="$"
              tone="dark"
              bare
            />
          ),
        }))}
      />
    </CodeSurface>
  );
}
