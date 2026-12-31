import { Button } from "@/ui/base/button";
import { Card } from "@/ui/composites/card";
import { CopyCommand } from "./CopyCommand";
import { SectionHeading } from "./SectionHeading";
import { ROUTES } from "@/lib/config";

/** The last word: the one command, and the guide. */
export function StartSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-36">
      <Card
        variant="raised"
        className="relative overflow-hidden py-20 text-center"
      >
        <div
          aria-hidden="true"
          className="dot-field pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        />
        <div className="relative flex flex-col items-center gap-7">
          <SectionHeading accent="one command" className="max-w-2xl">
            Start with
          </SectionHeading>
          <p className="text-lg text-muted">
            It shows you every change before it makes one.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <CopyCommand command="npx adire-ui init" />
            <Button href={ROUTES.docs.installation} size="lg">
              Read the setup guide
            </Button>
          </div>
        </div>
      </Card>
    </section>
  );
}
