import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { StepperItem, StepperList } from "@/ui/components/stepper";

/** Numbered steps, written as `<Steps>` around one `<Step>` per step. */
export function Steps({ className, ...props }: ComponentProps<"ol">) {
  return <StepperList className={cn("not-prose", className)} {...props} />;
}

/** One step: the markdown's own `###` heading is its title, the rest its body. */
export function Step({ className, ...props }: ComponentProps<"li">) {
  return (
    <StepperItem
      className={cn(
        /* Inside not-prose, so the step spaces its own heading, body and code. */
        "text-muted [&_h3]:mt-0 [&_h3]:mb-0 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:tracking-tight [&_h3]:text-heading [&>*+*]:mt-4 [&>h3+*]:mt-2",
        className,
      )}
      {...props}
    />
  );
}
