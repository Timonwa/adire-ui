import { Boxes } from "lucide-react";
import { List, ListItem } from "@/ui/base/list";
import { TOOL_MARKS } from "@/ui/assets/tool-marks";
import { CliTabs } from "./CliTabs";
import { FrameworksHeading } from "./FrameworksHeading";
import { HomeSection } from "./HomeSection";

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
    <HomeSection>
      <div className="flex flex-col items-center text-center">
        <FrameworksHeading />
        <p className="mt-6 max-w-xl text-lg text-muted">
          One command sets Adire UI up in any React app. It finds your
          framework, package manager, and import alias, adds Tailwind CSS v4 if
          it&apos;s missing, and asks before it changes anything.
        </p>
      </div>
      {/* The border color shows through the gaps between the cells as hairlines. */}
      <div className="mt-14 overflow-hidden rounded-2xl border border-border bg-border">
        <List
          marker="none"
          size="sm"
          className="grid grid-cols-2 gap-px sm:grid-cols-3 lg:grid-cols-6"
        >
          {FRAMEWORKS.map(({ name, Mark }) => (
            <ListItem key={name}>
              <div className="group flex h-full flex-col items-center justify-center gap-3 bg-surface-raised px-4 py-9">
                <Mark
                  aria-hidden="true"
                  strokeWidth={1.6}
                  className="size-[34px] text-muted transition-colors duration-base group-hover:text-heading"
                />
                <span className="text-muted transition-colors duration-base group-hover:text-heading">
                  {name}
                </span>
              </div>
            </ListItem>
          ))}
        </List>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
        <span className="text-subtle">with</span>
        <List
          marker="none"
          size="sm"
          className="flex-row flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {MANAGERS.map(({ name, Mark }) => (
            <ListItem key={name} icon={<Mark />}>
              {name}
            </ListItem>
          ))}
        </List>
      </div>
      <CliTabs />
    </HomeSection>
  );
}
