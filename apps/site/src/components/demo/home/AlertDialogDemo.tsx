"use client";

import { useState } from "react";
import { Button } from "@/ui/base/button";
import { AlertDialog } from "@/ui/composites/alert-dialog";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import { ALERT_DIALOG_ORDER } from "./landing-demo.data";

/** Adire UI's AlertDialog: a real modal inside its frame, so focus moves in, Tab stays inside, and Esc returns it. */
export function AlertDialogDemo() {
  usePreviewFrame();
  const [isOpen, setIsOpen] = useState(false);
  useReportToPage({ isOpen });
  const close = () => setIsOpen(false);
  return (
    <Stage className="flex items-center justify-center p-5 text-sm text-text">
      <Button tone="danger" onClick={() => setIsOpen(true)}>
        Cancel order {ALERT_DIALOG_ORDER}
      </Button>
      <AlertDialog
        open={isOpen}
        onOpenChange={close}
        title={`Cancel order ${ALERT_DIALOG_ORDER}?`}
        description="Bisi will get a text saying it's cancelled."
        cancelLabel="Keep it"
        confirmLabel="Cancel order"
        onConfirm={close}
        tone="danger"
        width="xs"
        radius="xl"
        hideClose
        className="[&_[data-initial-focus]]:border-transparent [&_[data-initial-focus]]:text-muted [&_[data-initial-focus]]:shadow-none [&_[data-slot=alert-dialog-description]]:mt-1 [&_[data-slot=alert-dialog-footer]]:mt-5 [&_[data-slot=alert-dialog-icon]]:hidden [&_[data-slot=alert-dialog-title]]:text-base"
      />
    </Stage>
  );
}
