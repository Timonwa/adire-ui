import { Boxes } from "lucide-react";
import { TOOL_MARKS } from "@/ui/assets/tool-marks";
import { CliTabs } from "./CliTabs";
import { FrameworksHeading } from "./FrameworksHeading";

const FRAMEWORKS = [
  { name: "Next.js", Mark: TOOL_MARKS.nextjs },
  { name: "Vite", Mark: TOOL_MARKS.vite },
  { name: "React Router", Mark: TOOL_MARKS.reactRouter },
  { name: "TanStack Start", Mark: TOOL_MARKS.tanstack },
  { name: "Astro", Mark: TOOL_MARKS.astro },
  { name: "Monorepos", Mark: Boxes },
];

const MANAGERS = [
  { name: "npm", Mark: TOOL_MARKS.npm },
  { name: "pnpm", Mark: TOOL_MARKS.pnpm },
  { name: "Yarn", Mark: TOOL_MARKS.yarn },
  { name: "Bun", Mark: TOOL_MARKS.bun },
];

/** Where Adire UI works, and the CLI that sets it up and looks after it. */
export function SetupSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="flex flex-col items-center text-center">
        <FrameworksHeading />
        <p className="mt-6 max-w-xl text-lg text-muted">
          One command sets Adire UI up in any React app. It finds your
          framework, package manager and import alias, adds Tailwind CSS v4 if
          it&apos;s missing, and asks before it changes anything.
        </p>
      </div>
      <ul className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
        {FRAMEWORKS.map(({ name, Mark }) => (
          <li
            key={name}
            className="group flex flex-col items-center justify-center gap-3 bg-surface-raised px-4 py-9"
          >
            <Mark
              aria-hidden="true"
              strokeWidth={1.6}
              className="size-[34px] text-muted transition-colors duration-base group-hover:text-heading"
            />
            <span className="text-sm text-muted transition-colors duration-base group-hover:text-heading">
              {name}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-subtle">
        <span>with</span>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
          {MANAGERS.map(({ name, Mark }) => (
            <li key={name} className="flex items-center gap-2">
              <Mark className="size-4" />
              {name}
            </li>
          ))}
        </ul>
      </div>
      <CliTabs />
    </section>
  );
}
