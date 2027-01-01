import type { ComponentProps } from "react";
import { Timeline, TimelineItem } from "@/ui/composites/timeline";

/** Numbered steps, written as `<Steps>` around one `<Step>` per step. */
export function Steps(props: ComponentProps<"ol">) {
  return <Timeline {...props} />;
}

/** One step: the markdown's own `###` heading is its title, the rest its body. */
export function Step({ children, ...props }: ComponentProps<"li">) {
  return (
    <TimelineItem {...props}>
      {/* The prose styles draw a step's lists and links but space only the page's own blocks, so the step spaces its own. */}
      <div className="text-muted [&>*+*]:mt-4 [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:tracking-tight [&>h3]:text-heading [&>h3+*]:mt-2">
        {children}
      </div>
    </TimelineItem>
  );
}
