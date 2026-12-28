import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Introduction",
  /* One page, not a Docs page beside a story that says the same. */
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const DOCS_URL = "https://adire-ui.vercel.app/docs";

const LINK = "font-medium text-link underline underline-offset-2";

const SECTIONS = [
  {
    name: "Foundations",
    text: "The tokens every component reads: the styles, colors, type, spacing, depth and motion.",
  },
  {
    name: "Base",
    text: "Components that render one element, such as a button or an input.",
  },
  {
    name: "Components",
    text: "Components built from base, such as a dialog or a data table.",
  },
  {
    name: "Brand",
    text: "Adire UI's own logo and how to use it. Nothing here installs into your app.",
  },
];

const TOOLBAR = [
  { name: "Mode", text: "Shows the page in light or dark mode." },
  {
    name: "Direction",
    text: "Lays the page out left to right or right to left.",
  },
  {
    name: "Style",
    text: "Shows the default theme's style, or Compact, the smallest spacing.",
  },
];

/** What Adire UI's Storybook holds, and how to browse it. */
export const Introduction: Story = {
  render: () => (
    <Page>
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl text-heading">Adire UI</h1>
        <p className="max-w-prose">
          Every Adire UI component, with its variations and the tests that check
          its behavior. You install components into your app as files you own,
          with Adire UI&apos;s CLI. The{" "}
          <a href={DOCS_URL} target="_top" className={LINK}>
            Adire UI docs
          </a>{" "}
          cover setting it up.
        </p>
      </div>
      <Section title="What's in the sidebar">
        <dl className="flex flex-col gap-3">
          {SECTIONS.map((section) => (
            <div key={section.name}>
              <dt className="font-semibold text-heading">{section.name}</dt>
              <dd className="text-muted">{section.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Change how the stories show">
        <p className="max-w-prose">
          The toolbar at the top of each story changes every story at once:
        </p>
        <dl className="flex flex-col gap-3">
          {TOOLBAR.map((item) => (
            <div key={item.name}>
              <dt className="font-semibold text-heading">{item.name}</dt>
              <dd className="text-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </Page>
  ),
};
