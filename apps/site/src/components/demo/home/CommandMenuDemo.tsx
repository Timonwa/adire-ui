"use client";

import { useState } from "react";
import { Button } from "@/ui/base/button";
import { CommandMenu } from "@/ui/composites/command-menu";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import { useSpokenOption } from "./use-spoken-option";
import { COMMAND_MENU_TRIGGER, COMMANDS } from "./landing-demo.data";

/** Adire UI's CommandMenu in its own frame, which says the command chosen and tells the page what a screen reader hears. */
export function CommandMenuDemo() {
  usePreviewFrame();
  const [isOpen, setIsOpen] = useState(false);
  const [chosen, setChosen] = useState<string>();
  useReportToPage({ hears: useSpokenOption() });
  const command = COMMANDS.find(({ value }) => value === chosen);
  return (
    <Stage className="flex flex-col items-center justify-center gap-4 p-5 text-sm text-text">
      <Button onClick={() => setIsOpen(true)}>{COMMAND_MENU_TRIGGER}</Button>
      <p role="status" className="min-h-5 text-muted">
        {command && !isOpen ? `You chose: ${command.label}` : null}
      </p>
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        items={COMMANDS}
        onSelect={setChosen}
        size="sm"
      />
    </Stage>
  );
}
