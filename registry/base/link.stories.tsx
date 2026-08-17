import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AnchorHTMLAttributes } from "react";
import { expect, within } from "storybook/test";
import { Link } from "@/components/ui/base/link";

const meta = {
	title: "Base/Link",
	component: Link,
	args: { href: "/pricing", children: "Pricing" },
	argTypes: {
		href: { control: "text" },
		as: { control: false, description: "Router link for this instance" },
	},
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Plain `<a>` out of the box — swap the default in link.tsx to use a router. */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link", { name: "Pricing" });
		await expect(link.tagName).toBe("A");
		await expect(link).toHaveAttribute("href", "/pricing");
	},
};

/**
 * Stands in for `next/link`: whatever component is passed receives href and the
 * rest of the props, which is how one edit switches the whole library over.
 */
function FakeRouterLink({
	href,
	children,
	...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
	return (
		<a href={href} data-router="true" {...props}>
			{children}
		</a>
	);
}

export const WithRouterComponent: Story = {
	args: { as: FakeRouterLink },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link", { name: "Pricing" });
		await expect(link).toHaveAttribute("data-router", "true");
		await expect(link).toHaveAttribute("href", "/pricing");
	},
};
