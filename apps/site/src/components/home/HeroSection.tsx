import { ArrowRight } from "lucide-react";
import { Link } from "@/ui/base/link";
import { CopyCommand } from "./CopyCommand";
import { HeroPlayground } from "./HeroPlayground";
import { ROUTES } from "@/lib/config";

/** The first screen: what Adire is, the way in, and a Button to try. */
export function HeroSection({
  base,
  components,
}: {
  base: number;
  components: number;
}) {
  return (
    <section className="relative">
      <div
        aria-hidden="true"
        className="dot-field pointer-events-none absolute inset-x-0 top-0 h-[34rem] opacity-70 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_0%,black,transparent)]"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pt-24 text-center lg:pt-32">
        <Link
          href={ROUTES.docs.allComponents}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-surface-raised py-1 ps-1.5 pe-3 text-[0.8125rem] text-text shadow-1 transition-colors hover:border-border-strong hover:text-heading"
        >
          <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium whitespace-nowrap text-accent-text">
            {base} + {components}
          </span>
          <span className="whitespace-nowrap sm:hidden">
            components, more coming
          </span>
          <span className="hidden sm:inline">
            base parts and components, with more on the way
          </span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
        <h1 className="max-w-4xl text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-heading sm:text-6xl lg:text-[4.5rem]">
          Components you own. A design system you{" "}
          <span className="font-serif text-[1.08em] font-normal tracking-[-0.01em] text-accent-text italic">
            shape
          </span>
          .
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Accessible React components for Tailwind CSS v4. They install into
          your project as source, and your theme decides how every one of them
          looks.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ROUTES.docs.installation}
            className="inline-flex h-11 items-center rounded-lg bg-heading px-5 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            Get started
          </Link>
          <CopyCommand command="npx adire init" className="bg-surface-raised" />
        </div>
      </div>
      <div className="relative mx-auto mt-20 max-w-5xl px-6">
        <HeroPlayground />
      </div>
    </section>
  );
}
