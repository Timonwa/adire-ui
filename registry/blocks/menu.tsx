"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "@/components/ui/base/link";
import {
	useAnchoredPanel,
	useDismiss,
	type AnchorAlign,
	type AnchorSide,
} from "@/components/ui/blocks/overlay-shared";
import { cn } from "@/lib/utils/cn";

export type MenuSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type MenuRadius = "none" | "sm" | "md" | "lg" | "xl";

const SIZES: Record<MenuSize, { item: string; text: string; panel: string }> = {
	xs: { item: "px-2 py-1 gap-1.5", text: "text-xs", panel: "min-w-40 p-1" },
	sm: { item: "px-2.5 py-1.5 gap-2", text: "text-sm", panel: "min-w-44 p-1" },
	md: { item: "px-3 py-2 gap-2", text: "text-sm", panel: "min-w-48 p-1.5" },
	lg: {
		item: "px-3.5 py-2.5 gap-2.5",
		text: "text-base",
		panel: "min-w-52 p-1.5",
	},
	xl: { item: "px-4 py-3 gap-3", text: "text-base", panel: "min-w-56 p-2" },
	"2xl": { item: "px-5 py-3.5 gap-3", text: "text-lg", panel: "min-w-64 p-2" },
	"3xl": { item: "px-6 py-4 gap-4", text: "text-xl", panel: "min-w-72 p-2.5" },
};

const RADII: Record<MenuRadius, string> = {
	none: "rounded-none",
	sm: "rounded-sm",
	md: "rounded-md",
	lg: "rounded-lg",
	xl: "rounded-xl",
};

export interface MenuAction {
	id: string;
	label: ReactNode;
	/** Leading icon, sized in em so it tracks the label. */
	icon?: ReactNode;
	/** Keyboard shortcut to show at the end — display only; you still bind it. */
	shortcut?: string;
	disabled?: boolean;
	/** Marks it destructive: danger text, and it reads as such. */
	danger?: boolean;
	/** A rule above this item, for grouping without a heading. */
	separatorBefore?: boolean;
	onSelect?: () => void;
	/** Makes it a link instead of a button — for an action that is a navigation. */
	href?: string;
}

export interface MenuProps {
	/** The control that opens it, rendered as given and wired for you. */
	trigger: ReactNode;
	actions: MenuAction[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Names the menu — what this set of actions is for. */
	label: string;
	side?: AnchorSide;
	align?: AnchorAlign;
	size?: MenuSize;
	radius?: MenuRadius;
	className?: string;
}

/**
 * A list of things to do, anchored to what opened it. This is the ARIA menu pattern,
 * which is not the dropdown pattern: a menu holds actions and moves focus onto each
 * item as you arrow through it, while a dropdown chooses a value and keeps focus on
 * the trigger. Using one for the other is the most common mistake in this corner of
 * a library, which is why they are two components here.
 *
 * Arrow keys move, Home and End jump, typing jumps to a label, Enter and Space run
 * the item, Escape closes and hands focus back, and Tab closes rather than walking
 * into the page behind an open menu. Disabled items are skipped, not landed on.
 */
export function Menu({
	trigger,
	actions,
	open,
	onOpenChange,
	label,
	side = "bottom",
	align = "start",
	size = "md",
	radius = "md",
	className,
}: MenuProps) {
	const id = useId();
	const menuId = `${id}-menu`;
	const anchorRef = useRef<HTMLSpanElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const itemsRef = useRef<(HTMLElement | null)[]>([]);
	const typed = useRef({ query: "", at: 0 });
	const [activeIndex, setActiveIndex] = useState(0);
	const sizes = SIZES[size];

	useAnchoredPanel(anchorRef, panelRef, { open, side, align });
	useDismiss(open, () => close(), [anchorRef, panelRef]);

	const enabled = actions
		.map((action, index) => (action.disabled ? -1 : index))
		.filter((index) => index >= 0);

	/* Focus moves onto the item itself, unlike a dropdown: a menu item is a control,
	   and the pattern expects focus to be where the action is. */
	useEffect(() => {
		if (!open) return;
		const first = enabled[0] ?? 0;
		setActiveIndex(first);
		itemsRef.current[first]?.focus();
	}, [open]);

	function close(restoreFocus = true) {
		onOpenChange(false);
		panelRef.current?.hidePopover?.();
		if (restoreFocus) {
			anchorRef.current?.querySelector<HTMLElement>("button, a")?.focus();
		}
	}

	const move = (to: number) => {
		setActiveIndex(to);
		itemsRef.current[to]?.focus();
	};

	const step = (direction: 1 | -1) => {
		const at = enabled.indexOf(activeIndex);
		/* Wraps, which the menu pattern asks for — a list of actions is a loop. */
		const next = enabled[(at + direction + enabled.length) % enabled.length];
		move(next ?? activeIndex);
	};

	const run = (action: MenuAction) => {
		if (action.disabled) return;
		action.onSelect?.();
		close();
	};

	const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				step(1);
				break;
			case "ArrowUp":
				event.preventDefault();
				step(-1);
				break;
			case "Home":
				event.preventDefault();
				move(enabled[0] ?? 0);
				break;
			case "End":
				event.preventDefault();
				move(enabled.at(-1) ?? 0);
				break;
			case "Escape":
				event.preventDefault();
				close();
				break;
			case "Tab":
				close(false);
				break;
			default: {
				if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
				const now = Date.now();
				typed.current.query =
					now - typed.current.at > 700
						? event.key.toLowerCase()
						: typed.current.query + event.key.toLowerCase();
				typed.current.at = now;
				const match = actions.findIndex(
					(action) =>
						!action.disabled &&
						String(action.label).toLowerCase().startsWith(typed.current.query),
				);
				if (match !== -1) move(match);
			}
		}
	};

	return (
		<>
			<span
				ref={anchorRef}
				className="inline-flex"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={menuId}
				onClick={() => (open ? close(false) : onOpenChange(true))}
			>
				{trigger}
			</span>

			<div
				ref={panelRef}
				popover="manual"
				id={menuId}
				role="menu"
				aria-label={label}
				onKeyDown={onKeyDown}
				className={cn(
					"absolute m-0 border border-border bg-surface-raised shadow-lg",
					sizes.panel,
					sizes.text,
					RADII[radius],
					!open && "hidden",
					className,
				)}
			>
				{actions.map((action, index) => {
					const shared = {
						role: "menuitem",
						/* Roving tabindex: one stop for the menu, arrows for the rest. */
						tabIndex: index === activeIndex ? 0 : -1,
						"aria-disabled": action.disabled || undefined,
						onMouseEnter: () => !action.disabled && move(index),
						ref: (node: HTMLElement | null) => {
							itemsRef.current[index] = node;
						},
						className: cn(
							"flex w-full cursor-pointer items-center text-start no-underline",
							sizes.item,
							RADII[radius === "none" ? "none" : "sm"],
							"focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus",
							action.danger ? "text-danger-text" : "text-text",
							!action.disabled && "hover:bg-neutral-soft focus:bg-neutral-soft",
							action.disabled && "cursor-not-allowed text-subtle",
						),
					};

					const body = (
						<>
							{action.icon}
							<span className="flex-1 truncate">{action.label}</span>
							{action.shortcut && (
								<span aria-hidden="true" className="ps-3 text-subtle text-xs">
									{action.shortcut}
								</span>
							)}
						</>
					);

					return (
						<div key={action.id}>
							{action.separatorBefore && (
								<div role="separator" className="my-1 h-px bg-border" />
							)}
							{action.href ? (
								<Link
									{...shared}
									href={action.href}
									onClick={() => close(false)}
								>
									{body}
								</Link>
							) : (
								<button
									{...shared}
									type="button"
									disabled={action.disabled}
									onClick={() => run(action)}
								>
									{body}
								</button>
							)}
						</div>
					);
				})}
			</div>
		</>
	);
}
