import { Stat } from "@/ui/composites/stat";
import { HomeSection } from "./HomeSection";
import { KeyboardDemo } from "./KeyboardDemo";
import { SectionHeading } from "./SectionHeading";

const STATS = [
  { label: "examples checked with Axe", value: "All" },
  { label: "text contrast in high contrast", value: "7:1" },
];

/** What every component is tested against. */
export function AccessibilitySection() {
  return (
    <HomeSection>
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
          <div className="grid grid-cols-2 divide-x divide-border border-y border-border py-6">
            {STATS.map((stat) => (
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
    </HomeSection>
  );
}
