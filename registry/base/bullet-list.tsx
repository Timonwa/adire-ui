import type { HTMLAttributes, LiHTMLAttributes } from "react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils/cn";

export type BulletListTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type BulletListSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const DOT_TONES: Record<BulletListTone, string> = {
	primary: "bg-accent",
	secondary: "bg-secondary",
	neutral: "bg-neutral-tone",
	success: "bg-success",
	warning: "bg-warning",
	danger: "bg-danger",
	info: "bg-info",
};

/* Dot top-margins are (line-height − dot)/2, pinning the dot to the first line. */
const SIZES: Record<
	BulletListSize,
	{ list: string; item: string; dot: string }
> = {
	xs: { list: "gap-1", item: "gap-2 text-xs", dot: "size-1.5 mt-[0.3125rem]" },
	sm: {
		list: "gap-1.5",
		item: "gap-2 text-sm",
		dot: "size-1.5 mt-[0.4375rem]",
	},
	md: { list: "gap-2", item: "gap-2.5 text-base", dot: "size-2 mt-2" },
	lg: {
		list: "gap-2.5",
		item: "gap-3 text-lg",
		dot: "size-2.5 mt-[0.5625rem]",
	},
	xl: { list: "gap-3", item: "gap-3 text-xl", dot: "size-2.5 mt-[0.5625rem]" },
	"2xl": { list: "gap-3.5", item: "gap-3.5 text-2xl", dot: "size-3 mt-2.5" },
	"3xl": {
		list: "gap-4",
		item: "gap-4 text-3xl",
		dot: "size-3.5 mt-[0.6875rem]",
	},
};

const BulletListContext = createContext<{
	tone: BulletListTone;
	size: BulletListSize;
}>({
	tone: "primary",
	size: "md",
});

export interface BulletListProps extends HTMLAttributes<HTMLUListElement> {
	/** Dot color for the whole list; items can override per line. */
	tone?: BulletListTone;
	size?: BulletListSize;
}

/** Themed bulleted list with tone-colored dots — feature lists, benefit rows. */
export function BulletList({
	tone = "primary",
	size = "md",
	className,
	children,
	...props
}: BulletListProps) {
	return (
		<BulletListContext.Provider value={{ tone, size }}>
			<ul
				/* Safari/VoiceOver drop list semantics when list-style is none. */
				role="list"
				className={cn("flex list-none flex-col", SIZES[size].list, className)}
				{...props}
			>
				{children}
			</ul>
		</BulletListContext.Provider>
	);
}

export interface BulletListItemProps extends LiHTMLAttributes<HTMLLIElement> {
	/** Overrides the list's tone for this line only. */
	tone?: BulletListTone;
}

export function BulletListItem({
	tone,
	className,
	children,
	...props
}: BulletListItemProps) {
	const list = useContext(BulletListContext);
	const sizes = SIZES[list.size];
	return (
		<li className={cn("flex items-start", sizes.item, className)} {...props}>
			{/* The dot is decoration — the list semantics already announce items. */}
			<span
				aria-hidden="true"
				className={cn(
					"shrink-0 rounded-full",
					sizes.dot,
					DOT_TONES[tone ?? list.tone],
				)}
			/>
			<span className="min-w-0">{children}</span>
		</li>
	);
}
