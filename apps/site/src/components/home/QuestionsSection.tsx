import { Code } from "@/ui/base/code";
import { Accordion } from "@/ui/composites/accordion";
import { SITE_DESCRIPTION } from "@/lib/config";

const QUESTIONS = [
  {
    id: "what",
    title: "What is Adire UI?",
    content: `${SITE_DESCRIPTION} You add components with a command, and they become files in your app to read and change.`,
    defaultOpen: true,
  },
  {
    id: "package",
    title: "Is there a package to install?",
    content:
      "No. You add each component with a command, and it becomes a file in your app. The command also adds the few npm packages it needs.",
  },
  {
    id: "updates",
    title: "How do updates work?",
    content: (
      <>
        Run <Code>npx adire-ui update</Code>. It merges Adire UI&apos;s changes
        and keeps your edits. If you both changed the same line, it marks the
        line for you to settle.
      </>
    ),
  },
  {
    id: "theme",
    title: "Do I have to use the default theme?",
    content:
      "No. Pick another ready-made theme, or make your own in the theme builder.",
  },
  {
    id: "fonts",
    title: "Can I use my own fonts?",
    content: (
      <>
        Yes. Load them in your app, then set <Code>--font-family</Code> to
        yours. Themes never load a font themselves.
      </>
    ),
  },
  {
    id: "free",
    title: "Is it free?",
    content:
      "Yes. Adire UI is open source under the MIT license, so you can use it in personal and paid work.",
  },
];

/** The questions people ask first. */
export function QuestionsSection() {
  return (
    <section className="mx-auto max-w-3xl px-6 pt-36">
      <h2 className="text-center text-4xl font-semibold tracking-[-0.035em]">
        Questions
      </h2>
      <div className="mt-10">
        <Accordion items={QUESTIONS} />
      </div>
    </section>
  );
}
