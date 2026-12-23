"use client";

import { useState } from "react";
import { Button } from "@/ui/base/button";
import { Accordion } from "@/ui/components/accordion";
import { Dialog } from "@/ui/components/dialog";
import { Popover } from "@/ui/components/popover";
import { SectionHeading } from "./SectionHeading";

const TILE = "flex min-h-64 flex-col gap-6 bg-surface-raised p-7";

/** The browser's own elements under Adire's overlays and disclosures, each one to try. */
export function PlatformSection() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="platform" after=", by default.">
          Built on the
        </SectionHeading>
        <p className="text-lg text-muted">
          Native elements first, so focus, Escape and stacking behave the way
          the browser does. Overlays animate with{" "}
          <code className="text-base">@starting-style</code>, and most
          components need only clsx and tailwind-merge.
        </p>
      </div>
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">&lt;dialog&gt;</p>
          <div className="flex flex-1 items-start pt-2">
            <Button
              variant="outline"
              tone="neutral"
              onClick={() => setIsDialogOpen(true)}
            >
              Open a dialog
            </Button>
            <Dialog
              open={isDialogOpen}
              onClose={() => setIsDialogOpen(false)}
              title="A native dialog"
              description="The browser keeps focus inside and closes it on Esc."
              confirmLabel="Close"
              onConfirm={() => setIsDialogOpen(false)}
            />
          </div>
          <p className="text-sm text-muted">Modal, Dialog and Drawer</p>
        </div>
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">
            &lt;div popover&gt;
          </p>
          <div className="flex flex-1 items-start pt-2">
            <Popover
              label="Popover"
              open={isPopoverOpen}
              onOpenChange={setIsPopoverOpen}
              trigger={
                <Button variant="outline" tone="neutral">
                  Show a popover
                </Button>
              }
            >
              <p className="w-56 text-sm">
                Light dismiss and the top layer, from the browser. Press Esc or
                click outside to close it.
              </p>
            </Popover>
          </div>
          <p className="text-sm text-muted">
            An HTML attribute: Menu, Popover and Tooltip
          </p>
        </div>
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">&lt;details&gt;</p>
          <div className="flex-1">
            <Accordion
              headingLevel={3}
              items={[
                {
                  id: "dyeing",
                  title: "How long does dyeing take?",
                  content: "Three days for most cloths.",
                },
              ]}
            />
          </div>
          <p className="text-sm text-muted">Accordion</p>
        </div>
      </div>
    </section>
  );
}
