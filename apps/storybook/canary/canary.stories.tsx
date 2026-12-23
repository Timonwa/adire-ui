import type { Meta, StoryObj } from "@storybook/react-vite";

/* Fails on purpose: scripts/test-passes.mjs runs it before the passes and expects these
   two violations, so a test setup that stops running axe can't pass unnoticed. */
const meta = {
  title: "Canary",
  parameters: { a11y: { test: "error" } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A button with no name and two 10px targets side by side. */
export const Violations: Story = {
  render: () => (
    <div>
      <button type="button" style={{ width: 10, height: 10, padding: 0 }} />
      <button
        type="button"
        aria-label="Second"
        style={{ width: 10, height: 10, padding: 0 }}
      />
    </div>
  ),
};
