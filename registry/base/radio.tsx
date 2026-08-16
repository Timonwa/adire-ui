"use client";

import { createContext, useContext, useId } from "react";
import type {
	FieldsetHTMLAttributes,
	InputHTMLAttributes,
	ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

export type RadioTone =
	| "primary"
	| "secondary"
	| "neutral"
	| "success"
	| "warning"
	| "danger"
	| "info";
export type RadioSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/* Native engine — accent-color recolors the dot; the browser keeps
   auto-contrast, keyboard arrow behavior, and forced-colors. */
const TONES: Record<RadioTone, string> = {
	primary: "accent-accent",
	secondary: "accent-secondary",
	neutral: "accent-neutral-tone",
	success: "accent-success",
	warning: "accent-warning",
	danger: "accent-danger",
	info: "accent-info",
};

const SIZES: Record<
	RadioSize,
	{ control: string; label: string; description: string }
> = {
	xs: { control: "size-3.5", label: "text-xs", description: "text-[0.625rem]" },
	sm: { control: "size-4", label: "text-sm", description: "text-xs" },
	md: { control: "size-[1.125rem]", label: "text-sm", description: "text-xs" },
	lg: { control: "size-5", label: "text-base", description: "text-sm" },
	xl: { control: "size-6", label: "text-lg", description: "text-base" },
	"2xl": { control: "size-7", label: "text-xl", description: "text-lg" },
	"3xl": { control: "size-8", label: "text-2xl", description: "text-xl" },
};

interface RadioGroupContextValue {
	name?: string;
	tone: RadioTone;
	size: RadioSize;
	value?: string;
	onValueChange?: (value: string) => void;
	disabled?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue>({
	tone: "primary",
	size: "md",
});

export interface RadioGroupProps extends Omit<
	FieldsetHTMLAttributes<HTMLFieldSetElement>,
	"onChange"
> {
	/** Group caption — rendered as the fieldset's legend. */
	label?: ReactNode;
	/** Shared input name; auto-generated when omitted. */
	name?: string;
	/** Controlled selection — pairs with onValueChange. */
	value?: string;
	onValueChange?: (value: string) => void;
	tone?: RadioTone;
	size?: RadioSize;
	orientation?: "vertical" | "horizontal";
}

/** Fieldset-semantic radio set — the legend names the group for everyone. */
export function RadioGroup({
	label,
	name,
	value,
	onValueChange,
	tone = "primary",
	size = "md",
	orientation = "vertical",
	disabled,
	className,
	children,
	...props
}: RadioGroupProps) {
	const autoName = useId();
	return (
		<fieldset
			disabled={disabled}
			className={cn("min-w-0", className)}
			{...props}
		>
			{label && (
				<legend className={cn("mb-2 font-medium text-text", SIZES[size].label)}>
					{label}
				</legend>
			)}
			<RadioGroupContext.Provider
				value={{
					name: name ?? autoName,
					tone,
					size,
					value,
					onValueChange,
					disabled,
				}}
			>
				<div
					className={cn(
						"flex gap-3",
						orientation === "vertical"
							? "flex-col"
							: "flex-row flex-wrap gap-x-6",
					)}
				>
					{children}
				</div>
			</RadioGroupContext.Provider>
		</fieldset>
	);
}

export interface RadioProps extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"size" | "type"
> {
	/** Visible label; when omitted, pass aria-label so the dot still has a name. */
	label?: ReactNode;
	/** Muted helper line under the label, wired via aria-describedby. */
	description?: ReactNode;
	tone?: RadioTone;
	size?: RadioSize;
}

/** One option — inherits name/tone/size/selection from its RadioGroup. */
export function Radio({
	label,
	description,
	tone,
	size,
	className,
	id,
	name,
	value,
	checked,
	onChange,
	disabled,
	...props
}: RadioProps) {
	const group = useContext(RadioGroupContext);
	const autoId = useId();
	const inputId = id ?? autoId;
	const descriptionId = `${inputId}-description`;
	const sizes = SIZES[size ?? group.size];
	const isControlled = group.value !== undefined && value !== undefined;

	const input = (
		<input
			type="radio"
			id={inputId}
			name={name ?? group.name}
			value={value}
			checked={isControlled ? group.value === String(value) : checked}
			onChange={(event) => {
				onChange?.(event);
				if (event.target.checked && value !== undefined) {
					group.onValueChange?.(String(value));
				}
			}}
			disabled={disabled}
			aria-describedby={description ? descriptionId : undefined}
			className={cn(
				"mt-0.5",
				sizes.control,
				TONES[tone ?? group.tone],
				!label && className,
			)}
			{...props}
		/>
	);

	if (!label) return input;

	/* Same clean-name pattern as Checkbox: the label wraps only the label text. */
	return (
		<span
			className={cn(
				"flex items-start gap-2.5",
				disabled && "cursor-not-allowed opacity-70",
				className,
			)}
		>
			{input}
			<span className="min-w-0">
				<label
					htmlFor={inputId}
					className={cn(
						"block font-medium text-text",
						!disabled && "cursor-pointer",
						sizes.label,
					)}
				>
					{label}
				</label>
				{description && (
					<span
						id={descriptionId}
						className={cn("block text-muted", sizes.description)}
					>
						{description}
					</span>
				)}
			</span>
		</span>
	);
}
