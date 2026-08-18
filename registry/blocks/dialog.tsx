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
import { SCRIM, TONES, type Size, type Tone } from "@/lib/utils/scales";

export type DialogSize = Size;

/* The whole ladder. A dialog asks about anything, so there is no tone it cannot be
   asking in — including success, for the one that only reports what already went right. */
export const DIALOG_TONES = TONES;
export type DialogTone = Tone;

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

/* Carried in the header as well as on the confirm button, so the kind of answer being
   asked for is legible before a word is read. The three brand tones show no icon: an
   ordinary question needs no sign beside it, and a sign on everything says nothing. */
const TONE_TEXT: Record<DialogTone, string> = {
	primary: "",
	secondary: "",
	neutral: "",
	success: "text-success",
	info: "text-info",
	warning: "text-warning",
	danger: "text-danger",
};

const ICONS: Record<DialogTone, ReactNode> = {
	primary: null,
	secondary: null,
	neutral: null,
	success: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="m9 12 2 2 4-4" />
		</>
	),
	info: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 16v-4" />
			<path d="M12 8h.01" />
		</>
	),
	warning: (
		<>
			<path d="M12 9v4" />
			<path d="M12 17h.01" />
			<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
		</>
	),
	danger: (
		<>
			<path d="M3 6h18" />
			<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
			<path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
		</>
	),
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
	/**
	 * Waits on the confirm button while the action runs, and locks every other way out
	 * — cancel, the close button, the backdrop and Escape — so the dialog cannot be
	 * dismissed out from under work that has already started.
	 */
	confirming?: boolean;
	tone?: DialogTone;
	size?: DialogSize;
	/** Extra controls in the footer, before cancel and confirm. */
	footerStart?: ReactNode;
	/**
	 * Set false when a decision is required: no close button, no backdrop click, and
	 * Escape does nothing, so the only ways out are the answers in the footer. Keep
	 * at least one of them — a dialog with no answer and no escape is a trap.
	 */
	dismissible?: boolean;
	/**
	 * Defaults to `dismissible`, and is ignored when that is false: a required decision
	 * cannot be handed a button that ends it anyway.
	 */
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
 * the backdrop, the inert page behind and Escape. Focus starts on cancel, so Enter
 * dismisses rather than confirms. Mark another control `data-initial-focus` to move it.
 *
 * `dismissible={false}` takes away every exit but the answers themselves — no
 * close button, no backdrop click, no Escape — for a decision that cannot be deferred.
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
	dismissible = true,
	showClose = dismissible,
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
			onClick={(event) =>
				dismissible && !confirming && backdropClose(event, onClose)
			}
			/* The platform fires cancel for Escape; preventing it is what keeps a required
			   decision — or one already under way — on screen. */
			onCancel={(event) => {
				if (!dismissible || confirming) event.preventDefault();
			}}
			className={cn(
				"m-auto w-[calc(100%-2rem)] rounded-lg border border-border bg-surface-raised text-text shadow-4",
				SCRIM,
				sizes.panel,
				className,
			)}
		>
			<div className="flex items-start justify-between gap-4">
				<div className="flex min-w-0 items-start gap-3">
					{ICONS[tone] && (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
							className={cn("mt-0.5 size-5 shrink-0", TONE_TEXT[tone])}
						>
							{ICONS[tone]}
						</svg>
					)}
					<h2
						id={titleId}
						className={cn("font-semibold text-heading", sizes.title)}
					>
						{title}
					</h2>
				</div>
				{dismissible && showClose && (
					<IconButton
						label={closeLabel}
						variant="ghost"
						tone="neutral"
						size="sm"
						disabled={confirming}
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
				{footerStart && (
					<div
						className={cn("me-auto", confirming && "opacity-60")}
						/* inert rather than a guess at what is inside: footerStart can hold a
						   link, which has no disabled state of its own. */
						inert={confirming || undefined}
					>
						{footerStart}
					</div>
				)}
				{/* The answers share a group so they wrap together: left loose beside a long
				    footerStart, the confirm button drops to a line of its own and the pair
				    stops reading as a pair. */}
				<div className="flex flex-wrap items-center justify-end gap-2">
					<Button
						/* Focus starts here, on the safe answer — see the note in modal-shared
						   about why this is an attribute rather than React's autoFocus. */
						data-initial-focus=""
						variant="outline"
						tone="neutral"
						disabled={confirming}
						onClick={onClose}
					>
						{cancelLabel}
					</Button>
					{onConfirm && (
						<Button tone={tone} loading={confirming} onClick={onConfirm}>
							{confirmLabel}
						</Button>
					)}
				</div>
			</div>
		</dialog>
	);
}
