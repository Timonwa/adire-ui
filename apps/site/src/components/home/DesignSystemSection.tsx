import { getStyleSeeds } from "@/lib/server";
import { Button } from "@/ui/base/button";
import { DesignSystemDemo } from "./DesignSystemDemo";
import { SectionHeading } from "./SectionHeading";
import { ROUTES } from "@/lib/config";

/** Styles and seeds: the theme is the app's own, and the tools keep it sound. */
export function DesignSystemSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="not a skin">Your design system,</SectionHeading>
        <div>
          <p className="text-lg text-muted">
            Start from a style, then set every token: color, corners, density,
            type, depth and motion. Update components without losing a thing,
            and take the same tokens into Figma.
          </p>
          <Button
            href={ROUTES.site.builder}
            variant="outline"
            tone="neutral"
            className="mt-5 bg-surface-raised text-heading"
          >
            Open the theme builder
          </Button>
        </div>
      </div>
      <DesignSystemDemo styles={getStyleSeeds()} initial="soft" />
      <div className="mt-6 grid gap-6 text-sm sm:grid-cols-3">
        <p className="text-muted">
          <span className="font-medium text-heading">Your changes stay.</span>{" "}
          Running add again keeps every file you&apos;ve edited; diff shows what
          you changed.
        </p>
        <p className="text-muted">
          <span className="font-medium text-heading">
            Checked like Adire UI&apos;s own.
          </span>{" "}
          adire-ui theme check tests your theme for missing tokens and WCAG
          contrast.
        </p>
        <p className="text-muted">
          <span className="font-medium text-heading">In Figma too.</span> The
          same tokens export as a design-tokens file, with light and dark as two
          modes for Figma Variables.
        </p>
      </div>
    </section>
  );
}
