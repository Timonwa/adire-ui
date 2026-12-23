"use client";

import { useState } from "react";
import { Button } from "@adire/release/ui/base/button";
import { Accordion } from "@adire/release/ui/components/accordion";
import { Dialog } from "@adire/release/ui/components/dialog";
import { Popover } from "@adire/release/ui/components/popover";
import { Stage } from "../Stage";
import { usePreviewFrame } from "../use-preview-frame";

/* Top-start, as the tiles place their buttons, so an overlay has the room below it. */
const STAGE = "flex items-start p-4 text-text";

/** The <dialog> tile's demo: a native modal, opened inside its own frame. */
export function PlatformDialogDemo() {
  usePreviewFrame();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Stage className={STAGE}>
      <Button
        variant="outline"
        tone="neutral"
        onClick={() => setIsOpen(true)}
        className="bg-surface-raised"
      >
        Open a dialog
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="A native dialog"
        description="The browser keeps focus inside and closes it on Esc."
        confirmLabel="Close"
        onConfirm={() => setIsOpen(false)}
      />
    </Stage>
  );
}

/** The popover tile's demo: the top layer and light dismiss, inside its own frame. */
export function PlatformPopoverDemo() {
  usePreviewFrame();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Stage className={STAGE}>
      <Popover
        label="Popover"
        open={isOpen}
        onOpenChange={setIsOpen}
        /* Narrower than its size on a phone, so it stays inside its frame. */
        className="max-w-[calc(100vw-2rem)]"
        trigger={
          <Button
            variant="outline"
            tone="neutral"
            className="bg-surface-raised"
          >
            Show a popover
          </Button>
        }
      >
        <p className="max-w-56 text-sm">
          Light dismiss and the top layer, from the browser. Press Esc or click
          outside to close it.
        </p>
      </Popover>
    </Stage>
  );
}

/** The <details> tile's demo: one Accordion item. */
export function PlatformAccordionDemo() {
  usePreviewFrame();
  return (
    <Stage className={STAGE}>
      <Accordion
        headingLevel={3}
        className="w-full"
        items={[
          {
            id: "dyeing",
            title: "How long does dyeing take?",
            content: "Three days for most cloths.",
          },
        ]}
      />
    </Stage>
  );
}
