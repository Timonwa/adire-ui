import { ArrowRight } from "lucide-react";
import { Button } from "@/ui/base/button";
import { CopyCommand } from "./CopyCommand";
import { HeroPlayground } from "./HeroPlayground";
import { ROUTES } from "@/lib/config";

/** The first screen: what Adire UI is, the way in, and a Button to try. */
export function HeroSection({ components }: { components: number }) {
  return (
    <section className="relative">
      <div
        aria-hidden="true"
        className="dot-field pointer-events-none absolute inset-x-0 top-0 h-[34rem] opacity-70 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_0%,black,transparent)]"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pt-24 text-center lg:pt-32">
        <Button
          href={ROUTES.docs.components}
          variant="outline"
          tone="neutral"
          size="sm"
          radius="full"
          end={<ArrowRight aria-hidden="true" />}
          className="mb-8 bg-surface-raised"
        >
          {components} components
        </Button>
        <h1 className="max-w-4xl text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-heading sm:text-6xl lg:text-[4.5rem]">
          React components you{" "}
          <span className="font-serif text-[1.08em] font-normal tracking-[-0.01em] text-accent-text italic">
            own
          </span>
          , for Tailwind CSS v4.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Add them to your app as files you can read and change. One theme file
          sets how they all look.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button href={ROUTES.docs.installation} size="lg">
            Set up Adire UI
          </Button>
          <CopyCommand command="npx adire-ui init" />
        </div>
      </div>
      <div className="relative mx-auto mt-20 max-w-5xl px-6">
        <HeroPlayground />
      </div>
    </section>
  );
}
