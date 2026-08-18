"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/base/button";
import { IconButton } from "@/components/ui/base/icon-button";
import {
	backdropClose,
	useModalDialog,
} from "@/components/ui/blocks/modal-shared";
import { cn } from "@/lib/utils/cn";
import { SCRIM, type Size, type Tone } from "@/lib/utils/scales";

export type DialogSize = Size;

/* The tones a confirmation can speak in: proceed, take care, or destroy. The other
   families say nothing about an answer. `satisfies` keeps each one a real tone. */
export const DIALOG_TONES = [
	"primary",
	"warning",
	"danger",
] as const satisfies readonly Tone[];
export type DialogTone = (typeof DIALOG_TONES)[number];

const SIZES: Record<
	DialogSize,
	{ panel: string; title: string; body: string }
> = {
	xs: { panel: "max-w-xs p-4", title: "text-base", body: "text-xs" },
	sm: { panel: "max-w-sm p-5", title: "text-lg", body: "text-sm" },
	md: { panel: "max-w-md p-6", title: "text-lg", body: "text-sm" },
	lg: { panel: "max-w-lg p-6", title: "text-xl", body: "text-base" },
	xl: { panel: "max-w-xl p-7", title: "text-xl", body: "text-base" },
	"2xl": { panel: "max-w-2xl p-8", title: "text-2xl", body: "text-lg" },
	"3xl": { panel: "max-w-3xl p-10", title: "text-3xl", body: "text-lg" },
};

/* The tone of the thing being confirmed, carried by the confirm button. */
const TONES: Record<DialogTone, "primary" | "danger" | "warning"> = {
	primary: "primary",
	danger: "danger",
	warning: "warning",
};

export interface DialogProps {
	open: boolean;
	onClose: () => void;
	/** The question, as a heading. It names the dialog for assistive tech too. */
	title: ReactNode;
	/** What confirming will do — the consequence, not a restatement of the title. */
	description?: ReactNode;
	/** Anything more than the description: a list of what will be deleted, a warning. */
	children?: ReactNode;
	confirmLabel?: string;
	cancelLabel?: string;
	onConfirm?: () => void;
	/** Waits on the confirm button while the action runs. */
	confirming?: boolean;
	tone?: DialogTone;
	size?: DialogSize;
	/** Extra controls in the footer, before cancel and confirm. */
	footerStart?: ReactNode;
	showClose?: boolean;
	closeLabel?: string;
	className?: string;
}

/**
 * A question that has to be answered before anything else can happen: a header with
 * the question, a body with its consequence, and a footer with the two answers. Its
 * shape is fixed: use `modal` instead for the same top layer with no shape at all.
 *
 * A real `<dialog>` opened with `showModal()`, so the platform gives the focus trap,
 * the backdrop, the inert page behind and Escape. Focus starts on cancel, so Enter dismisses
 * rather than confirms. Mark another control `data-initial-focus` to move it.
 *
 * Write the confirm button as the verb — "Delete order", not "OK" — so it can be
 * read on its own by someone who tabs to it without hearing the question.
 */
export function Dialog({
	open,
	onClose,
	title,
	description,
	children,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	onConfirm,
	confirming = false,
	tone = "primary",
	size = "md",
	footerStart,
	showClose = true,
	closeLabel = "Close",
	className,
}: DialogProps) {
	const id = useId();
	const titleId = `${id}-title`;
	const descriptionId = `${id}-description`;
	const dialogRef = useRef<HTMLDialogElement>(null);
	const sizes = SIZES[size];

	useModalDialog(dialogRef, open, onClose);

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			aria-describedby={description ? descriptionId : undefined}
			onClick={(event) => backdropClose(event, onClose)}
			className={cn(
				"m-auto w-[calc(100%-2rem)] rounded-lg border border-border bg-surface-raised text-text shadow-xl",
				SCRIM,
				sizes.panel,
				className,
			)}
		>
			<div className="flex items-start justify-between gap-4">
				<h2
					id={titleId}
					className={cn("font-semibold text-heading", sizes.title)}
				>
					{title}
				</h2>
				{showClose && (
					<IconButton
						label={closeLabel}
						variant="ghost"
						tone="neutral"
						size="sm"
						onClick={onClose}
						className="-me-1 -mt-1 shrink-0"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M18 6 6 18" />
							<path d="m6 6 12 12" />
						</svg>
					</IconButton>
				)}
			</div>

			{description && (
				<p id={descriptionId} className={cn("mt-2 text-muted", sizes.body)}>
					{description}
				</p>
			)}

			{children && <div className={cn("mt-4", sizes.body)}>{children}</div>}

			<div className="mt-6 flex flex-wrap items-center justify-end gap-2">
				{footerStart && <div className="me-auto">{footerStart}</div>}
				<Button
					/* Focus starts here, on the safe answer — see the note in modal-shared
					   about why this is an attribute rather than React's autoFocus. */
					data-initial-focus=""
					variant="outline"
					tone="neutral"
					onClick={onClose}
				>
					{cancelLabel}
				</Button>
				{onConfirm && (
					<Button tone={TONES[tone]} loading={confirming} onClick={onConfirm}>
						{confirmLabel}
					</Button>
				)}
			</div>
		</dialog>
	);
}
