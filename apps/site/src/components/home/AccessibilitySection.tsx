import { Stat } from "@/ui/composites/stat";
import { KeyboardDemo } from "./KeyboardDemo";
import { SectionHeading } from "./SectionHeading";

/** What the tests hold every component to, counted from the stories themselves. */
export function AccessibilitySection({
  stories,
  playTests,
}: {
  stories: number;
  playTests: number;
}) {
  const stats = [
    {
      label: "examples checked with Axe",
      value: stories.toLocaleString("en-US"),
    },
    {
      label: "behavior tests, keyboard included",
      value: playTests.toLocaleString("en-US"),
    },
    { label: "text contrast in high contrast", value: "7:1" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-8">
          <SectionHeading accent="tested">
            Accessibility, built in and
          </SectionHeading>
          <p className="text-lg text-muted">
            Every component is built and tested to meet WCAG 2.2 AA, starting
            with the keyboard and screen readers. You get that work with each
            one you add, and check the pages you build with them.
          </p>
          <div className="grid grid-cols-3 divide-x divide-border border-y border-border py-6 rtl:divide-x-reverse">
            {stats.map((stat) => (
              <Stat
                key={stat.label}
                label={stat.label}
                value={stat.value}
                className="justify-between px-4 first:ps-0 last:pe-0"
              />
            ))}
          </div>
        </div>
        <KeyboardDemo />
      </div>
    </section>
  );
}
