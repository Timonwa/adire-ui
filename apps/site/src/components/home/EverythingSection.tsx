import {
  AppWindow,
  ArrowLeftRight,
  Atom,
  Languages,
  Route,
  SunMoon,
} from "lucide-react";
import { IconTile } from "@/ui/base/icon-tile";
import { List, ListItem } from "@/ui/base/list";
import { Card, CardDescription, CardTitle } from "@/ui/composites/card";

const POINTS = [
  {
    Icon: SunMoon,
    title: "Light, dark and system",
    detail:
      "The mode is set before the page shows, so dark mode never flashes white.",
  },
  {
    Icon: Route,
    title: "Your router, your images",
    detail:
      "Set your app's link and image components once, and Adire UI uses them everywhere.",
  },
  {
    Icon: Atom,
    title: "React 19 and server components",
    detail:
      "Components render on the server unless they need the browser, and they all work with the React Compiler.",
  },
  {
    Icon: ArrowLeftRight,
    title: "Right to left",
    detail: "Layouts and arrow keys follow the page's direction.",
  },
  {
    Icon: AppWindow,
    title: "Built on the browser",
    detail:
      "Dialogs, menus and accordions use the browser's own elements, with no animation library to load.",
  },
  {
    Icon: Languages,
    title: "In your language",
    detail: "Every word a component shows is a prop, so you can translate it.",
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
          The everyday things, already taken care of.
        </p>
      </div>
      <List
        marker="none"
        size="sm"
        className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {POINTS.map(({ Icon, title, detail }) => (
          <ListItem key={title}>
            <Card size="lg" className="h-full">
              <IconTile tone="primary" size="sm">
                <Icon />
              </IconTile>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{detail}</CardDescription>
            </Card>
          </ListItem>
        ))}
      </List>
    </section>
  );
}
