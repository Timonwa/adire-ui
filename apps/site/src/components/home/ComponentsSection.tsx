"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Tabs } from "@/ui/composites/tabs";
import { CommandMenuDemoPanel } from "./components-section/CommandMenuDemoPanel";
import { PatternsComboboxDemoPanel } from "./components-section/PatternsComboboxDemoPanel";
import { PhotoUploadDemoPanel } from "./components-section/PhotoUploadDemoPanel";
import { OrdersTableDemoPanel } from "./components-section/OrdersTableDemoPanel";
import { HomeSection } from "./HomeSection";
import { SectionHeading } from "./SectionHeading";
import { ROUTES } from "@/lib/config";

const DEMOS = [
  { value: "table", label: "DataTable", content: <OrdersTableDemoPanel /> },
  {
    value: "combobox",
    label: "Combobox",
    content: <PatternsComboboxDemoPanel />,
  },
  {
    value: "command-menu",
    label: "CommandMenu",
    content: <CommandMenuDemoPanel />,
  },
  {
    value: "file-upload",
    label: "FileUpload",
    content: <PhotoUploadDemoPanel />,
  },
];

/** Four complete components, built live on the page, each with its states and what it announces. */
export function ComponentsSection() {
  return (
    <HomeSection>
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="Change anything">Open the file.</SectionHeading>
        <p className="text-lg text-muted">
          Every component you add is a file in your app. Change its words
          through props, style any part of it, or edit the code itself.
        </p>
      </div>
      <Tabs label="Component" variant="pills" items={DEMOS} className="mt-14" />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Every component comes with its states, keyboard support, and screen
          reader messages. These are four of them.
        </p>
        <Button
          href={ROUTES.docs.components}
          variant="outline"
          tone="neutral"
          end={<ArrowRight aria-hidden="true" />}
          className="bg-surface-raised"
        >
          See every component
        </Button>
      </div>
    </HomeSection>
  );
}
