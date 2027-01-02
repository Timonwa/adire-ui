import type { ChangeEvent, ReactNode } from "react";
import {
  Input,
  type InputBaseProps,
  type InputSize,
  type InputVariant,
} from "@/ui/base/input";
import { cn } from "@/lib/utils/cn";
import { FIELD_FOCUS } from "@/lib/utils/scales";

/** A value of `size`: the field's height and the text sizes of the label and the lines under the field, from `xs` to `3xl`. */
export type FileInputSize = InputSize;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type FileInputVariant = InputVariant;

/* The browser's button fills the field's start, so its padding follows the field's. */
const BUTTON_SIZES: Record<FileInputSize, string> = {
  xs: "file:me-2.5 file:px-2.5",
  sm: "file:me-3 file:px-3",
  md: "file:me-3.5 file:px-3.5",
  lg: "file:me-4 file:px-4",
  xl: "file:me-4 file:px-4",
  "2xl": "file:me-5 file:px-5",
  "3xl": "file:me-6 file:px-6",
};

/** The props FileInput takes besides its name, plus every `<input>` attribute except `type`, `size`, and the ones a file field ignores. */
export interface FileInputBaseProps extends Omit<
  InputBaseProps,
  | "type"
  | "value"
  | "defaultValue"
  | "placeholder"
  | "size"
  | "variant"
  | "start"
  | "end"
  | "endAction"
  | "showCount"
  | "loading"
  | "loadingPlacement"
> {
  /** The kinds of file the browser's picker offers, such as `"image/*,.pdf"`. A reader can still choose another kind, so check the files yourself too. */
  accept?: string;
  /** Lets the reader choose several files at once. Without it, each choice replaces the last. */
  multiple?: boolean;
  /** Called with the chosen files, or an empty list when the reader clears them. */
  onFilesChange?: (files: File[]) => void;
  /** Sets the height, padding, and text size together, matching Input's height at the same step. */
  size?: FileInputSize;
  /**
   * How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border.
   * @default "outline"
   */
  variant?: FileInputVariant;
}

/**
 * FileInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type FileInputProps = FileInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/**
 * A field for choosing files, on the browser's own `<input type="file">`, with Input's
 * label, description, and error. The browser writes its button and the chosen file's name, in the
 * reader's language. For a drop area that checks and lists the files, use FileUpload.
 */
export function FileInput({
  onFilesChange,
  onChange,
  size = "md",
  className,
  ...props
}: FileInputProps) {
  /* Attached only when asked for, so a server component can render it. */
  const handleChange =
    onFilesChange || onChange
      ? (event: ChangeEvent<HTMLInputElement>) => {
          onChange?.(event);
          onFilesChange?.(Array.from(event.target.files ?? []));
        }
      : undefined;
  return (
    <Input
      /* The `<input type="file">` itself, renamed from Input's slot; the label, description, and error keep Input's slots. */
      data-slot="file-input"
      {...props}
      type="file"
      onChange={handleChange}
      size={size}
      className={cn(
        /* The forms stylesheet leaves file inputs alone, so the field's box is drawn here. */
        "block cursor-pointer overflow-hidden rounded-md border ps-0 text-muted transition-[border-color,box-shadow] duration-fast disabled:cursor-not-allowed",
        "file:h-full file:rounded-none file:py-0 file:font-semibold",
        FIELD_FOCUS,
        BUTTON_SIZES[size],
        className,
      )}
    />
  );
}
