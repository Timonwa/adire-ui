"use client";

import { useState } from "react";
import { Button } from "@adire/release/ui/base/button";
import { Dialog } from "@adire/release/ui/components/dialog";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import { DIALOG_ORDER } from "./landing-demo.data";

/** Adire's Dialog: a real modal inside its frame, so focus moves in, Tab stays inside, and Esc returns it. */
export function DialogDemo() {
  usePreviewFrame();
  const [isOpen, setIsOpen] = useState(false);
  useReportToPage({ isOpen });
  const close = () => setIsOpen(false);
  return (
    <Stage className="flex items-center justify-center p-5 text-sm text-text">
      <Button tone="danger" onClick={() => setIsOpen(true)}>
        Cancel order {DIALOG_ORDER}
      </Button>
      <Dialog
        open={isOpen}
        onClose={close}
        title={`Cancel order ${DIALOG_ORDER}?`}
        description="Bisi will get a text saying it's cancelled."
        cancelLabel="Keep it"
        confirmLabel="Cancel order"
        onConfirm={close}
        tone="danger"
        width="xs"
        radius="xl"
        hideClose
        className="[&_[data-initial-focus]]:border-transparent [&_[data-initial-focus]]:text-muted [&_[data-initial-focus]]:shadow-none [&_[data-slot=dialog-description]]:mt-1 [&_[data-slot=dialog-footer]]:mt-5 [&_[data-slot=dialog-icon]]:hidden [&_[data-slot=dialog-title]]:text-base"
      />
    </Stage>
  );
}
