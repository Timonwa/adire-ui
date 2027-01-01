import { SectionHeading } from "./SectionHeading";

/** Where the name comes from: the cloth, and what the library shares with it. */
export function StorySection() {
  return (
    <section className="mx-auto max-w-3xl px-6 pt-36 text-center">
      <SectionHeading accent="one dye">Many cloths,</SectionHeading>
      <p className="mt-8 text-xl leading-relaxed text-pretty text-muted">
        Adire is the indigo-dyed cloth Yoruba women make in Nigeria. Every cloth
        has its own pattern, and they all come from the same dye. Your
        components work the same way: each does its own job, and they all take
        their look from one theme.
      </p>
    </section>
  );
}
