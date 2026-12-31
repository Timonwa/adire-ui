"use client";

import { useEffect, useRef, useState } from "react";
import { FileUpload } from "@/ui/composites/file-upload";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import {
  isUploadState,
  UPLOAD_LABEL,
  type UploadState,
} from "./landing-demo.data";

const MEGABYTE = 1_000_000;
const makePhoto = (name: string, size: number) =>
  new File([new Uint8Array(size)], name, { type: "image/jpeg" });

/** Hands the input a file as choosing one does, so the component checks it itself. */
function chooseFile(input: HTMLInputElement, file: File) {
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Adire UI's FileUpload in the state the page's switch sends, or the one the reader's own files bring. Nothing leaves the browser. */
export function PhotoUploadDemo() {
  const [run, setRun] = useState<{ id: number; state: UploadState }>({
    id: 0,
    state: "empty",
  });
  const [state, setState] = useState<UploadState>("empty");
  const boxRef = useRef<HTMLDivElement>(null);
  usePreviewFrame((args) => {
    if (!isUploadState(args.state)) return;
    const next = args.state;
    setRun((current) => ({ id: current.id + 1, state: next }));
    setState(next);
  });
  useReportToPage({ state });

  useEffect(() => {
    const input = boxRef.current?.querySelector("input");
    if (run.state === "empty" || !input) return;
    chooseFile(
      input,
      run.state === "added"
        ? makePhoto("eleko.jpg", 0.8 * MEGABYTE)
        : makePhoto("market-day.jpg", 3 * MEGABYTE),
    );
  }, [run]);

  return (
    <Stage className="flex justify-center p-5 text-text">
      <div ref={boxRef} className="w-full max-w-96">
        <FileUpload
          /* Remounted per state, so each one starts with no files or messages. */
          key={run.id}
          label={UPLOAD_LABEL}
          accept="image/*"
          maxSize={2 * MEGABYTE}
          maxFiles={3}
          multiple
          size="sm"
          onFilesChange={(files) =>
            setState(files.length > 0 ? "added" : "empty")
          }
          onReject={() => setState("rejected")}
        />
      </div>
    </Stage>
  );
}
