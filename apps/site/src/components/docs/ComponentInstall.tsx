import { Fragment, type ReactNode } from "react";
import { CommandTabs } from "@/ui/blocks/CommandTabs";
import type { InstallDetails } from "@/lib/server/data/component-pages.data";

export interface ComponentInstallProps {
  title: string;
  /** The name `npx adire-ui add` takes, such as "@adire-ui-firebase/data-table". */
  item: string;
  install: InstallDetails;
}

/** "A, B and C", for a short list read as a sentence. */
function joinWithAnd(parts: ReactNode[]): ReactNode {
  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (index === parts.length - 1 ? ", and " : ", ")}
      {part}
    </Fragment>
  ));
}

/** What `adire-ui add <item>` brings with it, and the command for each package manager. */
export function ComponentInstall({
  title,
  item,
  install,
}: ComponentInstallProps) {
  const helpers = install.helpers.map((helper, index) => (
    <Fragment key={helper}>
      {index > 0 && " and "}
      <code>{helper}</code>
    </Fragment>
  ));
  const brings: ReactNode[] = [
    ...install.components.map((component) => (
      <code key={component.title}>{component.title}</code>
    )),
    ...(install.helpers.length
      ? [
          <Fragment key="helpers">
            the {helpers} {install.helpers.length === 1 ? "helper" : "helpers"}
          </Fragment>,
        ]
      : []),
  ];
  return (
    <>
      {brings.length > 0 && (
        <p>
          {title} comes with what it uses: {joinWithAnd(brings)}. Each lands in
          your app as a file you own.
        </p>
      )}
      <div className="not-prose mt-4" data-pagefind-ignore>
        <CommandTabs command={`add ${item}`} />
      </div>
    </>
  );
}
