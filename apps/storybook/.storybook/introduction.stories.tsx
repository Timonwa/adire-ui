import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code } from "@/ui/base/code";
import { CopyButton } from "@/ui/base/copy-button";
import {
  DescriptionList,
  DescriptionListItem,
} from "@/ui/base/description-list";
import { Link } from "@/ui/base/link";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Introduction",
  /* One page, not a Docs page beside a story that says the same. */
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const DOCS_URL = "https://www.adire-ui.com/docs";

const COMMANDS = [
  {
    command: "npx adire-ui init",
    text: "Sets Adire UI up. Run it once, in your app’s folder.",
  },
  {
    command: "npx adire-ui add button",
    text: "Adds a component, with everything it needs.",
  },
];

const SIDEBAR = [
  {
    term: "Foundations",
    description:
      "What every component is styled with: colors, type, spacing, shadows and motion.",
  },
  {
    term: "Base",
    description: "Single elements, such as a button, an input or a badge.",
  },
  {
    term: "Composites",
    description:
      "Components built from base ones, such as a dialog, a menu or a data table.",
  },
];

const PANELS = [
  {
    term: "Docs",
    description:
      "The first page under its name, with every example and every prop.",
  },
  {
    term: "Controls",
    description:
      "The panel under an example. Change a prop and watch the component update.",
  },
  {
    term: "Code",
    description: "In the same panel: the example’s code, ready to copy.",
  },
];

/* Named by what each button shows at first, since that's all the toolbar prints. */
const TOOLBAR = [
  { term: "Light", description: "Switches between light and dark mode." },
  {
    term: "Left to right",
    description: "Switches to right to left, for languages such as Arabic.",
  },
];

function Terms({
  items,
}: {
  items: readonly { term: string; description: string }[];
}) {
  return (
    <DescriptionList orientation="horizontal">
      {items.map(({ term, description }) => (
        <DescriptionListItem
          key={term}
          term={
            <span className="text-base font-semibold text-heading">{term}</span>
          }
        >
          {description}
        </DescriptionListItem>
      ))}
    </DescriptionList>
  );
}

/** What Adire UI is, how to add it to an app and how to find your way around its Storybook. */
export const Introduction: Story = {
  render: () => (
    <Page>
      <div className="flex max-w-prose flex-col gap-3">
        <h1 className="text-3xl text-heading">Adire UI</h1>
        <p>
          React components for Tailwind CSS v4. Each one is added to your app as
          a file you own and can edit, and one theme file sets how they all
          look.
        </p>
        <p>
          Try every component here, then read the{" "}
          <Link href={DOCS_URL} target="_top" variant="underline">
            Adire UI docs
          </Link>{" "}
          to use them in your app.
        </p>
      </div>
      <Section title="Add it to your app">
        <ul className="flex flex-col gap-4">
          {COMMANDS.map(({ command, text }) => (
            <li key={command} className="flex flex-col gap-1">
              <span className="flex items-center gap-2">
                <Code>{command}</Code>
                <CopyButton
                  value={command}
                  labels={{ copy: `Copy ${command}` }}
                />
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Find a component">
        <p>The sidebar has three parts:</p>
        <Terms items={SIDEBAR} />
      </Section>
      <Section title="Try it out">
        <p>Open a component in the sidebar and you’ll find:</p>
        <Terms items={PANELS} />
      </Section>
      <Section title="See it another way">
        <p>
          Two buttons above each example change how every example looks. They
          start as:
        </p>
        <Terms items={TOOLBAR} />
      </Section>
    </Page>
  ),
};
