"use client";

import { useRef, useState } from "react";
import { Input } from "@/ui/base/input";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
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
  onOpen: (preset: Preset) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const fieldRef = useRef<HTMLInputElement>(null);

  function close() {
    setCode("");
    setError(undefined);
    onOpenChange(false);
  }

  function submit() {
    try {
      onOpen(decodePreset(code.trim()));
      close();
    } catch {
      /* Why it failed is no use to the reader: a wrong code is wrong, whatever was changed. */
      setError(
        "That code doesn't work. Copy the whole code again and paste it here.",
      );
      fieldRef.current?.focus();
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={close}
      title="Open a preset"
      description="Paste the preset code of a theme you or someone else made here."
      confirmLabel="Open preset"
      onConfirm={submit}
      confirmDisabled={code.trim() === ""}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (code.trim()) submit();
        }}
      >
        <Input
          ref={fieldRef}
          label="Preset code"
          spellCheck={false}
          autoComplete="off"
          value={code}
          error={error}
          onChange={(event) => {
            setCode(event.currentTarget.value);
            setError(undefined);
          }}
          className="font-mono"
        />
      </form>
      {/* After Enter the focus is already in the field, so its new error wouldn't be read. */}
      <VisuallyHidden role="status">{error}</VisuallyHidden>
    </AlertDialog>
  );
}
