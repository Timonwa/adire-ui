"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, DragEvent, ReactNode } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { formatNumberWithLocale } from "@/lib/utils/number";
import {
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_FRAME,
  FOCUS_RING_PEER,
  LABEL_TONE_CLASSES,
  TEXT_CLASSES,
  type Size,
  FIELD_DESCRIPTION,
  FIELD_ERROR,
  FIELD_LABEL,
} from "@/lib/utils/scales";
import { useControllableState, useFormReset } from "@/lib/utils/state";

/** A value of `size`: the text and spacing, from `xs` to `3xl`. */
export type FileUploadSize = Size;

/** The values of a rejection's `reason`: why a file was turned away. */
export const FILE_REJECTION_REASONS = ["type", "size", "count"] as const;
/** A value of `reason`: `type` for a kind `accept` doesn't take, `size` for one over `maxSize`, `count` for one past `maxFiles`. */
export type FileRejectionReason = (typeof FILE_REJECTION_REASONS)[number];

/** A file that wasn't added, and why. */
export interface FileRejection {
  /** The file. */
  file: File;
  /** Why it was turned away. */
  reason: FileRejectionReason;
}

/** The words FileUpload shows and reads, so they can be in your app's language. */
export interface FileUploadLabels {
  /** The button that opens the file picker. */
  choose: string;
  /** The words beside it, inviting a drop. */
  drop: string;
  /** The first word of each file's remove button, which ends with the file's name. */
  remove: string;
  /** Says why a file was turned away, such as "kente.png is larger than 5 MB." */
  rejected: (
    rejection: FileRejection,
    limits: { maxSize?: string; maxFiles?: number },
  ) => string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_FILE_UPLOAD_LABELS: FileUploadLabels = {
  choose: "Choose files",
  drop: "or drop them here",
  remove: "Remove",
  rejected: ({ file, reason }, { maxSize, maxFiles }) =>
    reason === "size"
      ? `${file.name} is larger than ${maxSize}.`
      : reason === "count"
        ? `${file.name} wasn't added: the limit is ${maxFiles} files.`
        : `${file.name} isn't a file type this takes.`,
};

/* Bytes in a size a person reads, in the locale's own digits and unit words. */
function formatFileSize(bytes: number, locale?: string): string {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return formatNumberWithLocale(value, {
    locale,
    style: "unit",
    unit: units[unit],
    unitDisplay: "short",
    maximumFractionDigits: unit === 0 ? 0 : 1,
  });
}

/* Whether a file matches `accept`, read as the native input reads it: extensions,
   exact types, or a family such as `image/*`. */
function isAccepted(file: File, accept: string | undefined): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) =>
      token.startsWith(".")
        ? name.endsWith(token)
        : token.endsWith("/*")
          ? type.startsWith(token.slice(0, -1))
          : type === token,
    );
}

/* Puts a list of files in the native input. */
function holdFiles(input: HTMLInputElement, files: readonly File[]) {
  if (typeof DataTransfer === "undefined") return;
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
}

/** FileUpload's props, plus every `<input>` attribute it doesn't replace, which reach the native file input. */
export interface FileUploadProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "size" | "children"
> {
  /** What the files are for, such as "Photos of the cloth". It names the file input. */
  label: ReactNode;
  /** The chosen files, to control them. Pair it with `onFilesChange`. */
  files?: File[];
  /**
   * The files chosen at first, when you don't pass `files`.
   * @default []
   */
  defaultFiles?: File[];
  /** Called with the new list of files when the reader adds or removes one. */
  onFilesChange?: (files: File[]) => void;
  /** Called with the files that weren't added, and why, so you can say more or log them. */
  onReject?: (rejections: FileRejection[]) => void;
  /** The kinds of file taken, as on a native input, such as `"image/*,.pdf"`. Others are turned away. */
  accept?: string;
  /** The largest file taken, in bytes. Larger ones are turned away. */
  maxSize?: number;
  /** How many files may be chosen in all, with `multiple`. Files past it are turned away. */
  maxFiles?: number;
  /** Lets the reader choose several files. Without it, a new file replaces the one before. */
  multiple?: boolean;
  /** A hint under the drop zone, such as the kinds and sizes taken. */
  description?: ReactNode;
  /** An error message under the hint. It marks the file input invalid. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The locale to write file sizes in. */
  locale?: string;
  /** Sets the text and spacing. */
  size?: FileUploadSize;
  /** The words FileUpload shows and reads, merged over `DEFAULT_FILE_UPLOAD_LABELS`. */
  labels?: Partial<FileUploadLabels>;
  /** Classes for the outer box, which holds the label, the drop zone and the list. `className` styles the drop zone. */
  wrapperClassName?: string;
}

/**
 * Collects files from a file button or a drop, checks them against `accept`, `maxSize`
 * and `maxFiles`, and lists them with a remove button each. It never uploads: your app
 * reads the files from `onFilesChange`, or a form submits them from the native input.
 */
export function FileUpload({
  label,
  files: filesProp,
  defaultFiles = [],
  onFilesChange,
  onReject,
  accept,
  maxSize,
  maxFiles,
  multiple = false,
  description,
  error,
  locale,
  size = "md",
  labels,
  wrapperClassName,
  className,
  disabled,
  id,
  "aria-describedby": consumerDescribedBy,
  ...props
}: FileUploadProps) {
  const words = { ...DEFAULT_FILE_UPLOAD_LABELS, ...labels };
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const statusId = `${inputId}-status`;
  /* `error={true}` marks the input invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useControllableState(filesProp, {
    defaultValue: defaultFiles,
    onValueChange: onFilesChange,
    resetWith: inputRef,
  });
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const [dragging, setDragging] = useState(false);
  const limits = {
    maxSize:
      maxSize === undefined ? undefined : formatFileSize(maxSize, locale),
    maxFiles,
  };

  /* The native input holds the chosen files too, so a form submits them as it would its own. */
  useEffect(() => {
    if (inputRef.current) holdFiles(inputRef.current, files);
  }, [files]);
  /* A reset empties the native input, even when the files are already the ones it started with. */
  useFormReset(inputRef, () => {
    setRejections([]);
    if (inputRef.current) holdFiles(inputRef.current, files);
  });

  const add = (incoming: File[]) => {
    const turnedAway: FileRejection[] = [];
    const kept: File[] = [];
    for (const file of incoming) {
      if (!isAccepted(file, accept)) turnedAway.push({ file, reason: "type" });
      else if (maxSize !== undefined && file.size > maxSize)
        turnedAway.push({ file, reason: "size" });
      else kept.push(file);
    }
    let next = multiple ? [...files, ...kept] : kept.slice(-1);
    if (multiple && maxFiles !== undefined && next.length > maxFiles) {
      for (const file of next.slice(maxFiles))
        turnedAway.push({ file, reason: "count" });
      next = next.slice(0, maxFiles);
    }
    setRejections(turnedAway);
    if (turnedAway.length > 0) onReject?.(turnedAway);
    if (kept.length > 0) setFiles(next);
  };

  const remove = (index: number) => {
    setFiles(files.filter((_, at) => at !== index));
    setRejections([]);
    inputRef.current?.focus();
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    add(Array.from(event.dataTransfer.files));
  };

  return (
    <div
      /* The outer box: the label, the drop zone, the hints and the list. It takes `wrapperClassName`. */
      data-slot="file-upload-field"
      className={cn("flex flex-col", TEXT_CLASSES[size], wrapperClassName)}
    >
      <span
        /* What the files are for, which also names the file input. */
        data-slot="file-upload-label"
        id={`${inputId}-label`}
        className={cn(
          FIELD_LABEL,
          disabled && "opacity-70",
          FIELD_LABEL_CLASSES[size],
        )}
      >
        {label}
      </span>
      <div
        /* The drop zone, around the file button. It takes `className`. */
        data-slot="file-upload"
        data-dragging={dragging ? "" : undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          /* Only leaving the zone counts, not moving onto the button inside it. */
          const to = event.relatedTarget;
          if (!(to instanceof Node) || !event.currentTarget.contains(to))
            setDragging(false);
        }}
        onDrop={onDrop}
        className={cn(
          FIELD_FRAME,
          "relative flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-lg border-2 border-dashed border-border-strong bg-field px-4 py-6 text-center",
          "data-dragging:border-border-focus data-dragging:bg-accent-soft",
          disabled && "opacity-70",
          className,
        )}
      >
        <input
          {...props}
          ref={inputRef}
          id={inputId}
          type="file"
          /* The native file input, hidden but focusable, which the button below is the label of. */
          data-slot="file-upload-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-labelledby={`${inputId}-label ${inputId}-choose`}
          aria-describedby={joinIds(
            consumerDescribedBy,
            description ? descriptionId : undefined,
            errorText ? errorId : undefined,
            rejections.length > 0 ? statusId : undefined,
          )}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? []);
            /* The browser has put what was picked in the input, so a file turned away
               would submit unless the list comes back first. */
            holdFiles(event.target, files);
            add(picked);
          }}
          className="peer sr-only"
        />
        <label
          htmlFor={inputId}
          id={`${inputId}-choose`}
          /* The button that opens the file picker, drawn on the input's label. */
          data-slot="file-upload-button"
          className={cn(
            "inline-flex cursor-pointer items-center rounded-md bg-surface px-3 py-1.5 font-semibold hover:bg-neutral-soft",
            LABEL_TONE_CLASSES.outline.neutral,
            disabled && "cursor-not-allowed",
            FOCUS_RING_PEER,
          )}
        >
          {words.choose}
        </label>
        {/* Left out while disabled, when nothing can be dropped here. */}
        {!disabled && (
          <span aria-hidden="true" className="text-muted">
            {words.drop}
          </span>
        )}
      </div>
      {description && (
        <span
          id={descriptionId}
          /* The hint under the drop zone. */
          data-slot="file-upload-description"
          className={cn(FIELD_DESCRIPTION, FIELD_HELPER_CLASSES[size])}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          id={errorId}
          /* The error message under the hint. */
          data-slot="file-upload-error"
          className={cn(FIELD_ERROR, FIELD_HELPER_CLASSES[size])}
        >
          {errorText}
        </span>
      )}
      {/* Announced as it changes, so a reader who dropped a file hears why it wasn't added. */}
      <div
        id={statusId}
        role="status"
        /* The messages for files that weren't added. */
        data-slot="file-upload-rejections"
        className={cn(
          "text-danger-text",
          FIELD_HELPER_CLASSES[size],
          rejections.length > 0 && "mt-1.5",
        )}
      >
        {rejections.map((rejection) => (
          <p key={`${rejection.file.name}-${rejection.reason}`}>
            {words.rejected(rejection, limits)}
          </p>
        ))}
      </div>
      {files.length > 0 && (
        <ul
          /* The chosen files. */
          data-slot="file-upload-list"
          className="mt-3 flex flex-col gap-1.5"
        >
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}`}
              /* One chosen file, with its size and remove button. */
              data-slot="file-upload-item"
              className="flex items-center gap-3 rounded-md border border-border px-3 py-1.5"
            >
              <span className="min-w-0 flex-1 truncate text-text">
                {file.name}
              </span>
              <span className="shrink-0 text-muted tabular-nums">
                {formatFileSize(file.size, locale)}
              </span>
              <CloseButton
                label={`${words.remove} ${file.name}`}
                size="xs"
                disabled={disabled}
                onClick={() => remove(index)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
