import { Code } from "@/ui/base/code";
import { getStyleSeeds, listThemes } from "@/lib/server";
import { Button } from "@/ui/base/button";
import { HomeSection } from "./HomeSection";
import { SectionHeading } from "./SectionHeading";
import { ThemeDemo } from "./ThemeDemo";
import { ROUTES } from "@/lib/config";
import { joinList } from "@/lib/utils";

/** One theme file for the whole look: a style to try, and what comes with a theme. */
export function ThemeSection() {
  const themeNames = joinList(listThemes().map((theme) => theme.title));
  return (
    <HomeSection>
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="the whole look">One file sets</SectionHeading>
        <div>
          <p className="text-lg text-muted">
            A theme is a style, colors, and fonts in one file. Change it and
            every component follows. Start from a ready-made theme, or make your
            own in the theme builder.
          </p>
          <Button
            href={ROUTES.site.builder}
            variant="outline"
            tone="neutral"
            className="mt-5 bg-surface-raised"
          >
            Open the theme builder
          </Button>
        </div>
      </div>
      <ThemeDemo styles={getStyleSeeds()} initial="soft" />
      <div className="mt-6 grid gap-6 text-sm sm:grid-cols-3">
        <p className="text-muted">
          <span className="font-medium text-heading">Ready-made themes.</span>{" "}
          {themeNames}. Add one with a command, then change it as much as you
          like.
        </p>
        <p className="text-muted">
          <span className="font-medium text-heading">
            Checked for contrast.
          </span>{" "}
          <Code>theme check</Code> tells you which colors are hard to read, in
          light, dark, and high contrast.
        </p>
        <p className="text-muted">
          <span className="font-medium text-heading">In Figma too.</span> Take
          any theme into Figma as variables, with its light, dark, and high
          contrast modes.
        </p>
      </div>
    </HomeSection>
  );
}
