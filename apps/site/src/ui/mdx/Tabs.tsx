import { Children, isValidElement, type ReactNode } from "react";
import { Tabs as AdireUiTabs } from "@/ui/composites/tabs";

export interface TabProps {
  /** Matches an entry in Tabs' `items`; without one, the tab takes the `items` entry at its place. */
  value?: string;
  children?: ReactNode;
}

/** One panel of `Tabs`; Tabs reads its props, so it renders only its children on its own. */
export function Tab({ children }: TabProps) {
  return <>{children}</>;
}

export interface TabsProps {
  /** Each tab's label, in order. */
  items: string[];
  /** Names the tab list for screen readers; defaults to the labels joined. */
  label?: string;
  defaultValue?: string;
  children?: ReactNode;
}

/** Content in tabs, written as `<Tabs items={[…]}><Tab value="…">…</Tab></Tabs>`. */
export function Tabs({ items, label, defaultValue, children }: TabsProps) {
  const tabs = Children.toArray(children).filter(isValidElement<TabProps>);
  return (
    <AdireUiTabs
      label={label ?? items.join(", ")}
      defaultValue={defaultValue}
      size="sm"
      className="not-prose"
      items={tabs.map((tab, index) => {
        const value = tab.props.value ?? items[index] ?? String(index);
        return {
          value,
          label: value,
          content: (
            <div className="flex flex-col gap-4">{tab.props.children}</div>
          ),
        };
      })}
    />
  );
}
