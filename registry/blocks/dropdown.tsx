"use client";

import {
	autoUpdate,
	computePosition,
	flip,
	offset,
	shift,
	/* Renamed: this component already has a `size` prop, and the collision is a
	   silent one — the prop shadows the middleware and it stops being callable. */
	size as fitInView,
} from "@floating-ui/dom";
import { useEffect, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type DropdownSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type DropdownRadius =
	"none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | "pill";
/** Which edge of the trigger the panel lines up with. */
export type DropdownAlign = "start" | "end";

/* Mirrors Select's ladder exactly — same field heights, same label sizes — because
   a custom dropdown that does not line up with the form controls beside it is worse
   than a native one. `pe-9` leaves room for the chevron, which is positioned rather
   than laid out, as in Select. */
const SIZES: Record<
	DropdownSize,
	{ field: string; label: string; option: string; text: string }
> = {
	xs: {
		field: "h-7 py-0 ps-2.5 text-xs",
		label: "text-xs",
		option: "px-2.5 py-1",
		text: "text-xs",
	},
	sm: {
		field: "h-8 py-0 ps-3 text-sm",
		label: "text-xs",
		option: "px-3 py-1.5",
		text: "text-sm",
	},
	md: {
		field: "h-10 py-0 ps-3.5 text-sm",
		label: "text-sm",
		option: "px-3.5 py-2",
		text: "text-sm",
	},
	lg: {
		field: "h-11 py-0 ps-4 text-base",
		label: "text-sm",
		option: "px-4 py-2",
		text: "text-base",
	},
	xl: {
		field: "h-12 py-0 ps-4 text-base",
		label: "text-base",
		option: "px-4 py-2.5",
		text: "text-base",
	},
	"2xl": {
		field: "h-14 py-0 ps-5 text-lg",
		label: "text-lg",
		option: "px-5 py-3",
		text: "text-lg",
	},
	"3xl": {
		field: "h-16 py-0 ps-6 text-xl",
		label: "text-xl",
		option: "px-6 py-3.5",
		text: "text-xl",
	},
};

const RADII: Record<DropdownRadius, string> = {
	none: "rounded-none",
	xs: "rounded-xs",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
	"2xl": "rounded-2xl",
	"3xl": "rounded-3xl",
	full: "rounded-full",
	pill: "rounded-pill",
};

export interface DropdownItem {
	value: string;
	label: ReactNode;
	/** Read after the label — what choosing this one means. */
	description?: ReactNode;
	disabled?: boolean;
	/** Leading icon; size it in em so it tracks the option's text. */
	icon?: ReactNode;
}

interface DropdownBaseProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"value" | "onChange" | "children"
> {
	items: DropdownItem[];
	/** Selected value. Nothing selected shows the placeholder. */
	value?: string;
	onChange: (value: string) => void;
	/** Shown when nothing is selected. */
	placeholder?: string;
	size?: DropdownSize;
	radius?: DropdownRadius;
	align?: DropdownAlign;
	/** Caps the panel and scrolls inside it. */
	maxHeight?: string;
	/** Matches the panel's width to the trigger's, for a field-shaped dropdown. */
	matchTriggerWidth?: boolean;
}

/**
 * A field carries either a visible `label` or an explicit `aria-label` — the type
 * refuses a nameless control, which is the most common defect in hand-rolled
 * dropdowns.
 */
export type DropdownProps = DropdownBaseProps &
	(
		| { label: ReactNode; "aria-label"?: string }
		| { label?: ReactNode; "aria-label": string }
	);

const CHEVRON = (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		/* Positioned like Select's, at the logical end so it mirrors in RTL. It
		   rotates, which a native select cannot do — the one liberty taken here. */
		className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle transition-transform duration-fast group-aria-expanded:-translate-y-1/2 group-aria-expanded:rotate-180"
	>
		<path d="m6 9 6 6 6-6" />
	</svg>
);

const CHECK = (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		className="size-[1em] shrink-0"
	>
		<path d="M20 6 9 17l-5-5" />
	</svg>
);

/**
 * Choose one value from a list, in a panel this library draws rather than the
 * browser. Use it outside forms — a table's rows-per-page, a sort order, a view
 * switch — where a native `select` cannot be styled to match. Inside a form, use
 * Select: a native control is worth more than a matching one.
 *
 * The ARIA select-only combobox pattern: the trigger keeps focus and points at the
 * active option through `aria-activedescendant`, so nothing moves focus into the
 * panel and nothing has to put it back. Down and Up move, Home and End jump,
 * Enter and Space choose, Escape closes, typing jumps to a label, and Tab closes
 * and moves on. The panel is in the top layer, so a table's scroll box cannot clip
 * it, and Floating UI flips it when there is no room below.
 */
export function Dropdown({
	items,
	value,
	onChange,
	label,
	placeholder = "Select…",
	size = "md",
	radius = "md",
	align = "start",
	maxHeight = "16rem",
	matchTriggerWidth = false,
	disabled,
	className,
	id,
	"aria-label": ariaLabel,
	...props
}: DropdownProps) {
	const autoId = useId();
	const triggerId = id ?? autoId;
	const panelId = `${triggerId}-panel`;
	const labelId = `${triggerId}-label`;
	const sizes = SIZES[size];

	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const typed = useRef({ query: "", at: 0 });

	const [open, setOpen] = useState(false);
	const selectedIndex = items.findIndex((item) => item.value === value);
	const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0));
	const active = items[activeIndex];

	/* Anchored in the top layer: the panel is a popover, so it escapes any
	   overflow-hidden ancestor, and Floating UI keeps it against the trigger while
	   anything scrolls or resizes. */
	useEffect(() => {
		const trigger = triggerRef.current;
		const panel = panelRef.current;
		if (!open || !trigger || !panel) return;

		panel.showPopover?.();
		const place = () =>
			computePosition(trigger, panel, {
				placement: align === "end" ? "bottom-end" : "bottom-start",
				middleware: [
					offset(4),
					flip({ padding: 8 }),
					shift({ padding: 8 }),
					fitInView({
						padding: 8,
						apply: ({ availableHeight, rects, elements }) => {
							elements.floating.style.maxHeight = `min(${maxHeight}, ${availableHeight}px)`;
							if (matchTriggerWidth) {
								elements.floating.style.minWidth = `${rects.reference.width}px`;
							}
						},
					}),
				],
			}).then(({ x, y }) => {
				panel.style.left = `${x}px`;
				panel.style.top = `${y}px`;
			});

		place();
		return autoUpdate(trigger, panel, place);
	}, [open, align, maxHeight, matchTriggerWidth]);

	/* The active option has to be in view for the keyboard to be any use. */
	useEffect(() => {
		if (!open) return;
		panelRef.current
			?.querySelector(`[data-index="${activeIndex}"]`)
			?.scrollIntoView({ block: "nearest" });
	}, [open, activeIndex]);

	const close = (restoreFocus = true) => {
		setOpen(false);
		panelRef.current?.hidePopover?.();
		if (restoreFocus) triggerRef.current?.focus();
	};

	const choose = (index: number) => {
		const item = items[index];
		if (!item || item.disabled) return;
		onChange(item.value);
		close();
	};

	const step = (from: number, direction: 1 | -1) => {
		for (let i = from + direction; i >= 0 && i < items.length; i += direction) {
			if (!items[i].disabled) return i;
		}
		return from;
	};

	const firstEnabled = () => items.findIndex((item) => !item.disabled);
	const lastEnabled = () => {
		for (let i = items.length - 1; i >= 0; i--)
			if (!items[i].disabled) return i;
		return 0;
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
		const openKeys = ["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"];
		if (!open && openKeys.includes(event.key)) {
			event.preventDefault();
			setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled());
			setOpen(true);
			return;
		}
		if (!open) return;

		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				setActiveIndex(step(activeIndex, 1));
				break;
			case "ArrowUp":
				event.preventDefault();
				setActiveIndex(step(activeIndex, -1));
				break;
			case "Home":
				event.preventDefault();
				setActiveIndex(firstEnabled());
				break;
			case "End":
				event.preventDefault();
				setActiveIndex(lastEnabled());
				break;
			case "Enter":
			case " ":
				event.preventDefault();
				choose(activeIndex);
				break;
			case "Escape":
				event.preventDefault();
				close();
				break;
			case "Tab":
				/* Tab closes and moves on, rather than trapping focus in a chooser. */
				close(false);
				break;
			default: {
				/* Typeahead: printable keys jump to the next label that starts with what
				   has been typed, which is how a native select behaves. */
				if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
				const now = Date.now();
				typed.current.query =
					now - typed.current.at > 700
						? event.key.toLowerCase()
						: typed.current.query + event.key.toLowerCase();
				typed.current.at = now;
				const match = items.findIndex(
					(item) =>
						!item.disabled &&
						String(item.label).toLowerCase().startsWith(typed.current.query),
				);
				if (match !== -1) setActiveIndex(match);
			}
		}
	};

	const selected = items[selectedIndex];

	return (
		<div className={cn("inline-block", className)}>
			{label && (
				<span
					id={labelId}
					className={cn("mb-1.5 block font-medium text-text", sizes.label)}
				>
					{label}
				</span>
			)}

			<button
				ref={triggerRef}
				type="button"
				id={triggerId}
				role="combobox"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={panelId}
				aria-activedescendant={
					open && active ? `${panelId}-${activeIndex}` : undefined
				}
				aria-labelledby={label ? labelId : undefined}
				aria-label={ariaLabel}
				disabled={disabled}
				onClick={() => (open ? close(false) : setOpen(true))}
				onKeyDown={onKeyDown}
				onBlur={(event) => {
					/* Clicking inside the panel must not close it; anything else does. */
					if (!panelRef.current?.contains(event.relatedTarget as Node)) {
						setOpen(false);
						panelRef.current?.hidePopover?.();
					}
				}}
				className={cn(
					/* The same field anatomy as Select: surface-raised, a strong border,
					   accent on hover, and the soft ring on focus rather than an outline —
					   forms.css sets that for native controls, and a dropdown standing in
					   for one has to match it. */
					"group relative inline-flex w-full items-center justify-between gap-2 pe-9 text-start",
					"border border-border-strong bg-surface-raised text-text",
					"transition-[border-color,box-shadow] duration-fast",
					"hover:not-disabled:not-focus:border-accent",
					"focus-visible:border-border-focus focus-visible:shadow-[0_0_0_3px_var(--color-accent-soft)] focus-visible:outline-none",
					"aria-expanded:border-border-focus aria-expanded:shadow-[0_0_0_3px_var(--color-accent-soft)]",
					"disabled:pointer-events-none disabled:opacity-70",
					sizes.field,
					RADII[radius],
				)}
				{...props}
			>
				<span className={cn("truncate", !selected && "text-muted")}>
					{selected ? selected.label : placeholder}
				</span>
				{CHEVRON}
			</button>

			{/* popover puts the panel in the top layer, so no ancestor's overflow can
			    clip it and no z-index has to be negotiated. */}
			<div
				ref={panelRef}
				popover="manual"
				id={panelId}
				role="listbox"
				aria-labelledby={label ? labelId : undefined}
				aria-label={label ? undefined : ariaLabel}
				className={cn(
					"absolute m-0 overflow-y-auto border border-border bg-surface-raised p-1 shadow-lg",
					RADII[radius],
					sizes.text,
					!open && "hidden",
				)}
			>
				{items.map((item, index) => {
					const isSelected = item.value === value;
					return (
						<div
							key={item.value}
							id={`${panelId}-${index}`}
							data-index={index}
							role="option"
							aria-selected={isSelected}
							aria-disabled={item.disabled || undefined}
							/* Pointer only: focus never leaves the trigger, so the panel needs
							   no tab stops of its own. */
							onMouseDown={(event) => event.preventDefault()}
							onClick={() => choose(index)}
							onMouseEnter={() => !item.disabled && setActiveIndex(index)}
							className={cn(
								"flex cursor-pointer items-center gap-2",
								sizes.option,
								RADII[radius === "pill" || radius === "full" ? "md" : radius],
								index === activeIndex && !item.disabled && "bg-neutral-soft",
								isSelected && "font-semibold text-accent-strong",
								item.disabled && "cursor-not-allowed text-subtle",
							)}
						>
							{item.icon}
							<span className="flex min-w-0 flex-col">
								<span className="truncate">{item.label}</span>
								{item.description && (
									<span className="truncate text-muted text-xs">
										{item.description}
									</span>
								)}
							</span>
							<span className="ms-auto ps-2 text-accent-strong">
								{isSelected ? CHECK : null}
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
