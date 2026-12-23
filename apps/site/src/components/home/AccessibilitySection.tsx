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
      label: "stories checked with Axe",
      value: stories.toLocaleString("en-US"),
    },
    {
      label: "play tests, keyboard included",
      value: playTests.toLocaleString("en-US"),
    },
    { label: "text contrast in high contrast", value: "7:1" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-8">
          <SectionHeading accent="enforces">
            Accessibility the build
          </SectionHeading>
          <p className="text-lg text-muted">
            Every component is built for the keyboard and screen readers first,
            and the tests fail the build when one stops working.
          </p>
          <dl className="grid grid-cols-3 divide-x divide-border border-y border-border py-6 rtl:divide-x-reverse">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={index === 0 ? "pe-4" : index === 2 ? "ps-4" : "px-4"}
              >
                <dt className="text-xs text-muted">{stat.label}</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight text-heading tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <KeyboardDemo />
      </div>
    </section>
  );
}
