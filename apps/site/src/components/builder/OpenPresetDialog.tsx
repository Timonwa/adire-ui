"use client";

import { useState } from "react";
import { Input } from "@/ui/base/input";
import { AlertDialog } from "@/ui/composites/alert-dialog";
import { decodePreset, type Preset } from "@/lib/utils";

/** Loads a preset code into every input. */
export function OpenPresetDialog({
  open,
  onOpenChange,
  onOpen,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpen: (preset: Preset, code: string) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit() {
    try {
      const trimmed = code.trim();
      onOpen(decodePreset(trimmed), trimmed);
      setCode("");
      setError(null);
      onOpenChange(false);
    } catch {
      /* Why it failed is no use to the reader: a wrong code is wrong, whatever was changed. */
      setError(
        "That code doesn't work. Copy the whole code again and paste it here.",
      );
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Open a preset"
      description="Paste the preset code of a theme you or someone else made here."
      confirmLabel="Open preset"
      cancelLabel="Cancel"
      onConfirm={submit}
      confirmDisabled={code.trim() === ""}
    >
      <Input
        label="Preset code"
        spellCheck={false}
        autoComplete="off"
        value={code}
        error={error ?? undefined}
        onChange={(event) => {
          setCode(event.currentTarget.value);
          setError(null);
        }}
        className="font-mono"
      />
    </AlertDialog>
  );
}
