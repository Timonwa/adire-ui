"use client";

import { useState } from "react";
import { Button } from "@/ui/base/button";
import { Dialog } from "@/ui/components/dialog";
import { ComponentDemoPanel, DemoHint, quote } from "./ComponentDemoPanel";

const ORDER = "A-1042";

/** Adire's Dialog: a real modal, so focus moves in, Tab stays inside, and Esc returns it. */
export function DialogDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <ComponentDemoPanel
      bar={<DemoHint>Open it, press Tab, then Esc</DemoHint>}
      stageClassName="flex items-center justify-center"
      handles={[
        "Focus moves in",
        "Tab stays inside",
        "Esc closes it",
        "Focus returns to the button",
      ]}
      hears={quote(
        isOpen
          ? `Cancel order ${ORDER}?, dialog`
          : `Cancel order ${ORDER}, button`,
      )}
    >
      <Button tone="danger" onClick={() => setIsOpen(true)}>
        Cancel order {ORDER}
      </Button>
      <Dialog
        open={isOpen}
        onClose={close}
        title={`Cancel order ${ORDER}?`}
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
    </ComponentDemoPanel>
  );
}
