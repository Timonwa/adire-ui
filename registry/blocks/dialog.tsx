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
import {
	PANEL_WIDTH,
	PANEL_WIDTHS,
	SCRIM,
	TONES,
	type PanelWidth,
	type Size,
	type Tone,
} from "@/lib/utils/scales";

export type DialogSize = Size;
/* The shared ladder under the component's own name. */
export const DIALOG_WIDTHS = PANEL_WIDTHS;
export type DialogWidth = PanelWidth;

/* The whole ladder. A dialog asks about anything, so there is no tone it cannot be
   asking in — including success, for the one that only reports what already went right. */
export const DIALOG_TONES = TONES;
export type DialogTone = Tone;

/* Padding and type only. Width is its own prop, so a wide dialog can hold ordinary
   text — asking for room is not asking for bigger words. */
/* Everything in the panel that has a size takes it from the same step — the answers, the
   close button and the tone icon, not only the padding and the type. */
const SIZES: Record<
	DialogSize,
	{
		pad: string;
		title: string;
		body: string;
		button: Size;
		close: Size;
		icon: string;
	}
> = {
	xs: {
		pad: "p-4",
		title: "text-base",
		body: "text-xs",
		button: "xs",
		close: "xs",
		icon: "size-4",
	},
	sm: {
		pad: "p-5",
		title: "text-lg",
		body: "text-sm",
		button: "sm",
		close: "xs",
		icon: "size-4",
	},
	md: {
		pad: "p-6",
		title: "text-lg",
		body: "text-sm",
		button: "md",
		close: "sm",
		icon: "size-5",
	},
	lg: {
		pad: "p-6",
		title: "text-xl",
		body: "text-base",
		button: "md",
		close: "sm",
		icon: "size-5",
	},
	xl: {
		pad: "p-7",
		title: "text-xl",
		body: "text-base",
		button: "lg",
		close: "md",
		icon: "size-6",
	},
	"2xl": {
		pad: "p-8",
		title: "text-2xl",
		body: "text-lg",
		button: "lg",
		close: "md",
		icon: "size-6",
	},
	"3xl": {
		pad: "p-10",
		title: "text-3xl",
		body: "text-lg",
		button: "xl",
		close: "lg",
		icon: "size-7",
	},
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
	/**
	 * Anything more than the description: a list of what the answer covers, a warning, a
	 * "don't ask again" checkbox, a third choice that is neither answer. It renders above
	 * the footer, which is where anything taller than a button belongs.
	 */
	children?: ReactNode;
	confirmLabel?: string;
	/** Text on the button that closes. Say "Got it" when it is the only button. */
	cancelLabel?: string;
	onConfirm?: () => void;
	/**
	 * Waits on the confirm button while the action runs, and locks every other way out
	 * — cancel, the close button, the backdrop and Escape — so the dialog cannot be
	 * dismissed out from under work that has already started.
	 */
	confirming?: boolean;
	tone?: DialogTone;
	/** Everything inside that has a size: padding, type, the buttons, the icons. */
	size?: DialogSize;
	/** How wide the panel may get, from the shared ladder. */
	width?: DialogWidth;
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
	width = "md",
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
				PANEL_WIDTH[width],
				sizes.pad,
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
							className={cn("mt-0.5 shrink-0", sizes.icon, TONE_TEXT[tone])}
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
						size={sizes.close}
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
				{/* The answers share a group so they wrap together: loose in the row, the
				    confirm button drops to a line of its own and the pair stops reading as
				    a pair. */}
				<div className="flex flex-wrap items-center justify-end gap-2">
					<Button
						/* Focus starts here, on the safe answer — see the note in modal-shared
						   about why this is an attribute rather than React's autoFocus. */
						data-initial-focus=""
						/* Quiet beside a confirm button, because the confirm is the action. With
						   no confirm it IS the action, so it carries the tone instead of sitting
						   there grey under a coloured icon. */
						variant={onConfirm ? "outline" : "solid"}
						tone={onConfirm ? "neutral" : tone}
						size={sizes.button}
						disabled={confirming}
						onClick={onClose}
					>
						{cancelLabel}
					</Button>
					{onConfirm && (
						<Button
							tone={tone}
							size={sizes.button}
							loading={confirming}
							onClick={onConfirm}
						>
							{confirmLabel}
						</Button>
					)}
				</div>
			</div>
		</dialog>
	);
}
