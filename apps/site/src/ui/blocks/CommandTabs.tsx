"use client";

import { useState } from "react";
import { Tabs } from "@/ui/composites/tabs";
import { CodePanel, CodeSurface } from "@/ui/blocks/CodePanel";
import { CopyButton } from "@/ui/base/copy-button";
import {
  PACKAGE_MANAGERS,
  PACKAGE_RUNNERS,
  isPackageManager,
  type PackageManager,
} from "@/lib/constants";

/** One `adire-ui` command in a dark panel, with a tab for each package manager's way of running it. */
export function CommandTabs({ command }: { command: string }) {
  const [selected, setSelected] = useState<PackageManager>("npm");
  const commandFor = (manager: PackageManager) =>
    `${PACKAGE_RUNNERS[manager].run} adire-ui ${command}`;
  return (
    /* A dark-mode island, so the tabs and the copy button take dark tokens on the dark panel. */
    <CodeSurface tone="dark">
      <Tabs
        label="Package manager"
        size="xs"
        value={selected}
        onValueChange={(value) => isPackageManager(value) && setSelected(value)}
        listClassName="gap-0.5 px-2 pt-2 sm:gap-1"
        actions={
          <CopyButton
            value={commandFor(selected)}
            labels={{ copy: "Copy the command" }}
            variant="ghost"
            tone="neutral"
            size="xs"
          />
        }
        items={PACKAGE_MANAGERS.map((manager) => ({
          value: manager,
          label: PACKAGE_RUNNERS[manager].label,
          content: (
            /* Up over the gap Tabs leaves, since the code has its own padding. */
            <div className="-mt-2">
              <CodePanel
                code={commandFor(manager)}
                lang="bash"
                prompt="$"
                tone="dark"
                bare
              />
            </div>
          ),
        }))}
      />
    </CodeSurface>
  );
}
