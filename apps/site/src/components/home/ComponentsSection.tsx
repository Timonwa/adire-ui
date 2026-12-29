"use client";

import { ArrowRight } from "lucide-react";
import { Link } from "@/ui/base/link";
import { Tabs } from "@/ui/composites/tabs";
import { AlertDialogDemoPanel } from "./components-section/AlertDialogDemoPanel";
import { OrdersTableDemoPanel } from "./components-section/OrdersTableDemoPanel";
import { PhoneFieldDemoPanel } from "./components-section/PhoneFieldDemoPanel";
import { SectionHeading } from "./SectionHeading";
import { ToastDemoPanel } from "./components-section/ToastDemoPanel";
import { ROUTES } from "@/lib/config";

const DEMOS = [
  { value: "table", label: "DataTable", content: <OrdersTableDemoPanel /> },
  { value: "field", label: "Field", content: <PhoneFieldDemoPanel /> },
  { value: "toast", label: "Toast", content: <ToastDemoPanel /> },
  { value: "dialog", label: "AlertDialog", content: <AlertDialogDemoPanel /> },
];

/** Four complete components, built live on the page, each with its states and what it announces. */
export function ComponentsSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="and more coming">
          Complete components,
        </SectionHeading>
        <p className="text-lg text-muted">
          Change any text through props, style any part through{" "}
          <code className="text-base">data-slot</code>, pass a{" "}
          <code className="text-base">ref</code>, submit with any form library
          or none, and render on the server where it can.
        </p>
      </div>
      {/* Relative, so the caption can sit at the foot of the tab column: a tablist may hold only tabs. */}
      <div className="relative mt-14">
        <Tabs
          label="Component"
          orientation="vertical"
          size="sm"
          items={DEMOS}
          listClassName="w-full flex-row flex-wrap gap-1 border-e-0 border-b p-3 text-sm lg:w-auto lg:flex-col lg:flex-nowrap lg:border-e lg:border-b-0"
          className="grid items-stretch gap-0 overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-3 lg:h-[23rem] lg:grid-cols-[14rem_1fr] [&_[data-slot=tabs-panel]]:min-h-0 [&_[data-slot=tabs-trigger]]:me-0 [&_[data-slot=tabs-trigger]]:h-auto [&_[data-slot=tabs-trigger]]:rounded-lg [&_[data-slot=tabs-trigger]]:border-0 [&_[data-slot=tabs-trigger]]:px-3 [&_[data-slot=tabs-trigger]]:py-2 [&_[data-slot=tabs-trigger]]:text-sm [&_[data-slot=tabs-trigger]]:font-normal [&_[data-slot=tabs-trigger]]:text-muted [&_[data-slot=tabs-trigger]:hover]:bg-bg-subtle [&_[role=tab][aria-selected=true]]:bg-neutral-soft [&_[role=tab][aria-selected=true]]:font-medium [&_[role=tab][aria-selected=true]]:text-heading"
        />
        <p className="pointer-events-none absolute start-px bottom-px hidden w-56 px-6 pb-3 text-xs text-subtle lg:block">
          Every component ships its states, keyboard support and announcements.
          These are four of them.
        </p>
      </div>
      <p className="mt-8">
        <Link
          href={ROUTES.docs.catalog}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-heading underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-heading"
        >
          See every component, with more on the way
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </p>
    </section>
  );
}
