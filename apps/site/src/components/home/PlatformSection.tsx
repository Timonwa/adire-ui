import { PreviewStage } from "@/ui/blocks/PreviewStage";
import { getDemoUrl } from "@/lib/utils";
import { SectionHeading } from "./SectionHeading";

const TILE = "flex min-h-64 flex-col gap-6 bg-surface-raised p-7";
/* Tall enough for the overlay each tile opens, which stays inside its frame. */
const FRAME = "h-56";

/** The browser's own elements under Adire UI's overlays and disclosures, each one to try. */
export function PlatformSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="grid gap-6 md:grid-cols-2 md:items-end">
        <SectionHeading accent="platform" after=", by default.">
          Built on the
        </SectionHeading>
        <p className="text-lg text-muted">
          Native elements first, so focus, Escape and stacking behave the way
          the browser does. Overlays animate with{" "}
          <code className="text-base">@starting-style</code>, and most
          components need only clsx and tailwind-merge.
        </p>
      </div>
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">&lt;dialog&gt;</p>
          <PreviewStage
            src={getDemoUrl("platform-dialog")}
            title="AlertDialog preview"
            framed
            className={FRAME}
          />
          <p className="text-sm text-muted">Modal, AlertDialog and Drawer</p>
        </div>
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">
            &lt;div popover&gt;
          </p>
          <PreviewStage
            src={getDemoUrl("platform-popover")}
            title="Popover preview"
            framed
            className={FRAME}
          />
          <p className="text-sm text-muted">
            An HTML attribute: Menu, Popover and Tooltip
          </p>
        </div>
        <div className={TILE}>
          <p className="font-mono text-sm text-accent-text">&lt;details&gt;</p>
          <PreviewStage
            src={getDemoUrl("platform-accordion")}
            title="Accordion preview"
            framed
            className={FRAME}
          />
          <p className="text-sm text-muted">Accordion</p>
        </div>
      </div>
    </section>
  );
}
