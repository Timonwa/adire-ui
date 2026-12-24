import {
  ArrowLeftRight,
  Atom,
  Languages,
  Route,
  Server,
  SunMoon,
} from "lucide-react";
import { IconBadge } from "@/ui/base/icon-badge";

const POINTS = [
  {
    Icon: SunMoon,
    title: "Light, dark and system",
    detail: "Set before the first paint, so dark mode never flashes.",
  },
  {
    Icon: Route,
    title: "Your router, your images",
    detail:
      "Pass your link and image components once with LinkProvider and ImageProvider.",
  },
  {
    Icon: Server,
    title: "Server components",
    detail: '"use client" only where a component needs the browser.',
  },
  {
    Icon: ArrowLeftRight,
    title: "Right to left",
    detail:
      "Logical start and end throughout, so layouts follow the page's direction.",
  },
  {
    Icon: Atom,
    title: "React 19 and the React Compiler",
    detail:
      "ref is a plain prop, and every component compiles under the compiler.",
  },
  {
    Icon: Languages,
    title: "In your language",
    detail:
      "Every word a component shows is a prop, so you can translate all of it.",
  },
];

/** The everyday things a component library should just handle. */
export function EverythingSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-36">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-heading lg:text-4xl">
          And the rest you&apos;d{" "}
          <span className="font-serif font-normal text-accent-text italic">
            expect
          </span>
          .
        </h2>
        <p className="max-w-sm text-muted">
          The everyday things a component library should just handle.
        </p>
      </div>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border text-sm sm:grid-cols-2 lg:grid-cols-3">
        {POINTS.map(({ Icon, title, detail }) => (
          <li
            key={title}
            className="flex flex-col gap-3 bg-surface-raised p-6 transition-colors duration-base hover:bg-neutral-soft"
          >
            <IconBadge tone="primary" size="sm">
              <Icon />
            </IconBadge>
            <p className="font-medium text-heading">{title}</p>
            <p className="mt-1 text-muted">{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
