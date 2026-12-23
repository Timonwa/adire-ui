import { Accordion } from "@/ui/components/accordion";

const QUESTIONS = [
  {
    id: "package",
    title: "Is there a package to install?",
    content:
      "No. The CLI copies each component's source into your project, with the few npm packages it needs.",
    defaultOpen: true,
  },
  {
    id: "updates",
    title: "How do updates work?",
    content:
      "Run add again. Files you haven't changed update; files you've changed are kept until you pass --overwrite, and diff shows the difference.",
  },
  {
    id: "theme",
    title: "Do I have to use the default theme?",
    content:
      "No. The default theme is a starting point. Pick a style, set your colors in the theme builder, and the theme is yours.",
  },
  {
    id: "fonts",
    title: "Can I use my own fonts?",
    content:
      "Yes. Themes load no fonts; set --font-family and --font-family-display to yours.",
  },
  {
    id: "next",
    title: "What's coming next?",
    content:
      "More components, including a combobox, multi-select and date picker, then page sections and templates.",
  },
];

/** The questions people ask first. */
export function QuestionsSection() {
  return (
    <section className="mx-auto max-w-3xl px-6 pt-36">
      <h2 className="text-center text-4xl font-semibold tracking-[-0.035em] text-heading">
        Questions
      </h2>
      <div className="mt-10">
        <Accordion headingLevel={3} items={QUESTIONS} />
      </div>
    </section>
  );
}
