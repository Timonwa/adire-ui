import { Link } from "@/ui/base/link";
import { CopyCommand } from "./CopyCommand";
import { SectionHeading } from "./SectionHeading";
import { ROUTES } from "@/lib/config";

/** The last word: the one command, and the guide. */
export function StartSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-36">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-raised px-6 py-20 text-center shadow-2">
        <div
          aria-hidden="true"
          className="dot-field pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        />
        <div className="relative flex flex-col items-center gap-7">
          <SectionHeading accent="one command" className="max-w-2xl">
            Start with
          </SectionHeading>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <CopyCommand command="npx adire-ui init" className="bg-bg" />
            <Link
              href={ROUTES.docs.installation}
              className="inline-flex h-11 items-center rounded-lg bg-heading px-5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
            >
              Read the guide
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
