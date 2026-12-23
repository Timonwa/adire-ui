"use client";

import { useState } from "react";
import { Input } from "@/ui/base/input";
import { Dialog } from "@/ui/components/dialog";
import { PresetError, decodePreset, type Preset } from "@/lib/utils";

/** Loads a preset code into every input. */
export function OpenPresetDialog({
  open,
  onClose,
  onOpen,
}: {
  open: boolean;
  onClose: () => void;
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
      onClose();
    } catch (problem) {
      setError(
        problem instanceof PresetError
          ? problem.message
          : "That isn't a preset code. Copy it again from the theme builder.",
      );
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Open a preset"
      description="Paste a preset code from the theme builder or a shared link."
      confirmLabel="Open"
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
    </Dialog>
  );
}
