"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, DragEvent, ReactNode } from "react";
import { CloseButton } from "@/ui/base/close-button";
import { IconTile, type IconTileSize } from "@/ui/base/icon-tile";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { formatNumberWithLocale } from "@/lib/utils/number";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  CHOICE_DISABLED,
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_FRAME,
  TEXT_CLASSES,
  type Size,
  FIELD_LABEL,
} from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { useControllableState, useFormReset } from "@/lib/utils/state";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the drop area. */
    "data-slot": "file-upload-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "file-upload-error",
  },
};

/** A value of `size`: the drop area's icon, text, and spacing, from `xs` to `3xl`. */
export type FileUploadSize = Size;

const AREA_SIZES: Record<FileUploadSize, string> = {
  xs: "gap-2 px-3 py-4",
  sm: "gap-2 px-4 py-5",
  md: "gap-3 px-5 py-7",
  lg: "gap-3 px-6 py-8",
  xl: "gap-4 px-6 py-9",
  "2xl": "gap-4 px-8 py-10",
  "3xl": "gap-5 px-8 py-12",
};

/* A step down from the area's own size from 2xl, where a tile would crowd out the words. */
const ICON_SIZE_FOR: Record<FileUploadSize, IconTileSize> = {
  xs: "sm",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "lg",
  "2xl": "xl",
  "3xl": "2xl",
};

/* Lucide `upload`. */
const DEFAULT_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v12" />
    <path d="m17 8-5-5-5 5" />
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  </svg>
);

/** The values of a rejection's `reason`: why a file was turned away. */
export const FILE_REJECTION_REASONS = [
  "type",
  "too-small",
  "too-large",
  "count",
] as const;
/** A value of `reason`: `type` for a kind `accept` doesn't take, `too-small` for one under `minSize`, `too-large` for one over `maxSize`, and `count` for one past `maxFiles`. */
export type FileRejectionReason = (typeof FILE_REJECTION_REASONS)[number];

/** A file that wasn't added, and why. */
export interface FileRejection {
  /** The file that was turned away, as the browser gave it. */
  file: File;
  /** Why it was turned away, such as `too-large`. */
  reason: FileRejectionReason;
}

/** What FileUpload takes, in words a person reads: what `labels.limits` and `labels.rejected` build their words from. */
export interface FileUploadLimits {
  /** The kinds of file in `accept`, such as `["images", "PDF"]`. Empty when any kind is taken. */
  kinds: string[];
  /** The smallest file taken, such as "10 kB". */
  minSize?: string;
  /** The largest file taken, such as "5 MB". */
  maxSize?: string;
  /** How many files may be chosen in all. Unset without `multiple`. */
  maxFiles?: number;
  /** Whether the reader may choose several files. */
  multiple: boolean;
}

/** The words FileUpload shows and reads, so they can be in your app's language. */
export interface FileUploadLabels {
  /** The first words in the drop area when it takes one file. They're also part of the file input's accessible name. */
  choose: string;
  /** The words after `choose`, inviting a drop. */
  drop: string;
  /** The same words with `multiple`. */
  chooseSeveral: string;
  /** The words after `chooseSeveral`, inviting a drop. */
  dropSeveral: string;
  /** What `image/*` in `accept` is called in the limits. */
  images: string;
  /** What `video/*` in `accept` is called in the limits. */
  videos: string;
  /** What `audio/*` in `accept` is called in the limits. */
  audio: string;
  /** The line that says what the area takes, such as "Images up to 5 MB each, 3 files at most". Return an empty string to leave it out. */
  limits: (limits: FileUploadLimits) => string;
  /** The first word of each file's remove button, which ends with the file's name. */
  remove: string;
  /** Says why a file was turned away, such as "kente.png is larger than 5 MB." */
  rejected: (rejection: FileRejection, limits: FileUploadLimits) => string;
}

function describeLimits({
  kinds,
  minSize,
  maxSize,
  maxFiles,
  multiple,
}: FileUploadLimits): string {
  const kindWords =
    kinds.length > 1
      ? `${kinds.slice(0, -1).join(", ")} or ${kinds[kinds.length - 1]}`
      : kinds.join("");
  const sizeWords =
    minSize && maxSize
      ? `from ${minSize} to ${maxSize}`
      : maxSize
        ? `up to ${maxSize}`
        : minSize
          ? `at least ${minSize}`
          : kindWords && "only";
  const each = (minSize || maxSize) && multiple ? "each" : "";
  const countWords =
    maxFiles === undefined
      ? ""
      : `${maxFiles} ${maxFiles === 1 ? "file" : "files"} at most`;
  const words = [
    [kindWords, sizeWords, each].filter(Boolean).join(" "),
    countWords,
  ]
    .filter(Boolean)
    .join(", ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** FileUpload's English words, which `labels` replaces one by one. */
export const DEFAULT_FILE_UPLOAD_LABELS: FileUploadLabels = {
  choose: "Choose a file",
  drop: "or drop it here",
  chooseSeveral: "Choose files",
  dropSeveral: "or drop them here",
  images: "images",
  videos: "videos",
  audio: "audio",
  limits: describeLimits,
  remove: "Remove",
  rejected: ({ file, reason }, { minSize, maxSize, maxFiles }) =>
    reason === "too-large"
      ? `${file.name} is larger than ${maxSize}.`
      : reason === "too-small"
        ? `${file.name} is smaller than ${minSize}.`
        : reason === "count"
          ? `${file.name} wasn't added: the limit is ${maxFiles} ${maxFiles === 1 ? "file" : "files"}.`
          : `${file.name} isn't a file type this takes.`,
};

/* Types whose own name isn't the one people know the file by. */
const TYPE_NAMES: Record<string, string> = {
  jpeg: "JPG",
  plain: "TXT",
  quicktime: "MOV",
  msword: "DOC",
  "vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "vnd.ms-excel": "XLS",
  "vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  "vnd.ms-powerpoint": "PPT",
  "vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
};

/* The kinds in `accept` as a person says them: ".pdf" and "application/pdf" are both PDF. */
function readKinds(
  accept: string | undefined,
  words: FileUploadLabels,
): string[] {
  const families: Record<string, string> = {
    "image/*": words.images,
    "video/*": words.videos,
    "audio/*": words.audio,
  };
  const kinds = (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .map((token) => {
      const family = families[token];
      if (family) return family;
      const name = token.replace(/^\.|^.*\//, "").replace(/^x-|\+xml$/g, "");
      return TYPE_NAMES[name] ?? name.toUpperCase();
    });
  return Array.from(new Set(kinds));
}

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
  /** The smallest file taken, in bytes. Smaller ones are turned away. */
  minSize?: number;
  /** The largest file taken, in bytes, such as `5_000_000` for 5 MB. Larger ones are turned away. */
  maxSize?: number;
  /** How many files may be chosen in all, with `multiple`. Files past it are turned away. Without `multiple`, it does nothing. */
  maxFiles?: number;
  /** Lets the reader choose several files. Without it, a new file replaces the one before. */
  multiple?: boolean;
  /**
   * The icon at the top of the drop area, such as your own logo, or `false` for none.
   * @default An upload icon
   */
  icon?: ReactNode | false;
  /** A description under the drop area. The area itself already says the kinds, sizes, and number of files it takes. */
  description?: ReactNode;
  /** An error message under the description. It marks the file input invalid. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The locale to write file sizes in, such as `"en-NG"`. Without it, the server and the browser each use their own, so pass one when your server renders the page. */
  locale?: string;
  /** Sets the text, and the drop area's icon and spacing, together. */
  size?: FileUploadSize;
  /** The words FileUpload shows and reads, merged over `DEFAULT_FILE_UPLOAD_LABELS`. */
  labels?: Partial<FileUploadLabels>;
  /** Classes for the outer box, which holds the label, the drop area, and the list. `className` styles the drop area. */
  wrapperClassName?: string;
}

/**
 * An area to press or drop files on, which says what it takes. It checks each file against
 * `accept`, `minSize`, `maxSize`, and `maxFiles`, and lists them with a remove button each.
 * It never uploads: your app reads the files from `onFilesChange`, or a form submits them
 * from the native input. For a plain field one line tall, use FileInput.
 */
export function FileUpload({
  label,
  files: filesProp,
  defaultFiles = [],
  onFilesChange,
  onReject,
  accept,
  minSize,
  maxSize,
  maxFiles,
  multiple = false,
  icon,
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
  ref,
  ...props
}: FileUploadProps) {
  const words = { ...DEFAULT_FILE_UPLOAD_LABELS, ...labels };
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const limitsId = `${inputId}-limits`;
  const statusId = `${inputId}-status`;
  /* `error={true}` marks the input invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const [files, setFiles] = useControllableState(filesProp, {
    defaultValue: defaultFiles,
    onValueChange: onFilesChange,
    resetWith: inputRef,
  });
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const [dragging, setDragging] = useState(false);
  const limits: FileUploadLimits = {
    kinds: readKinds(accept, words),
    minSize:
      minSize === undefined ? undefined : formatFileSize(minSize, locale),
    maxSize:
      maxSize === undefined ? undefined : formatFileSize(maxSize, locale),
    maxFiles: multiple ? maxFiles : undefined,
    multiple,
  };
  const limitsText = words.limits(limits);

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
      else if (minSize !== undefined && file.size < minSize)
        turnedAway.push({ file, reason: "too-small" });
      else if (maxSize !== undefined && file.size > maxSize)
        turnedAway.push({ file, reason: "too-large" });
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

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    add(Array.from(event.dataTransfer.files));
  };

  return (
    <div
      /* The outer box: the label, the drop area, the lines under it, and the list. It takes `wrapperClassName`. */
      data-slot="file-upload-field"
      className={cn("flex flex-col", TEXT_CLASSES[size], wrapperClassName)}
    >
      <span
        /* What the files are for, which also names the file input. */
        data-slot="file-upload-label"
        id={`${inputId}-label`}
        className={cn(
          FIELD_LABEL,
          disabled && "opacity-50",
          FIELD_LABEL_CLASSES[size],
        )}
      >
        {label}
      </span>
      <label
        /* The drop area, which is the file input's label, so pressing it anywhere opens the file picker. It takes `className`. */
        data-slot="file-upload"
        data-dragging={dragging ? "" : undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          /* Only leaving the area counts, not moving onto the words inside it. */
          const to = event.relatedTarget;
          if (!(to instanceof Node) || !event.currentTarget.contains(to))
            setDragging(false);
        }}
        onDrop={onDrop}
        className={cn(
          FIELD_FRAME,
          "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border-strong bg-field text-center",
          "data-dragging:border-border-focus data-dragging:bg-accent-soft",
          disabled
            ? CHOICE_DISABLED
            : "cursor-pointer hover:border-border-focus",
          AREA_SIZES[size],
          className,
        )}
      >
        <input
          {...props}
          ref={mergedRef}
          id={inputId}
          type="file"
          /* The native file input, hidden but focusable. */
          data-slot="file-upload-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-labelledby={`${inputId}-label ${inputId}-choose`}
          aria-describedby={joinIds(
            consumerDescribedBy,
            limitsText ? limitsId : undefined,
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
          className="sr-only"
        />
        {icon !== false && (
          <IconTile size={ICON_SIZE_FOR[size]} radius="full">
            {icon ?? DEFAULT_ICON}
          </IconTile>
        )}
        <span className="flex flex-col gap-1">
          <span className="text-text">
            <span
              id={`${inputId}-choose`}
              /* The words that invite the reader to choose a file. */
              data-slot="file-upload-choose"
              className="font-semibold text-accent-text"
            >
              {multiple ? words.chooseSeveral : words.choose}
            </span>
            {/* Left out while disabled, when nothing can be dropped here. */}
            {!disabled && (
              <span aria-hidden="true">
                {" "}
                {multiple ? words.dropSeveral : words.drop}
              </span>
            )}
          </span>
          {limitsText && (
            <span
              id={limitsId}
              /* The kinds, sizes, and number of files the area takes. */
              data-slot="file-upload-limits"
              className={cn("text-muted", FIELD_HELPER_CLASSES[size])}
            >
              {limitsText}
            </span>
          )}
        </span>
      </label>
      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={errorText}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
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
