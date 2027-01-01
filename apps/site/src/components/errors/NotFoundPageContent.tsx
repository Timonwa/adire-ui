import { getDocsNav } from "@/lib/server";
import { Badge } from "@/ui/base/badge";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { Separator } from "@/ui/base/separator";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/composites/card";
import { GITHUB_URL, ROUTES } from "@/lib/config";
import { SearchField } from "@/ui/composites/docs";
import { DocsLayout } from "@/ui/layouts/DocsLayout";
import { SiteLayout } from "@/ui/layouts/SiteLayout";
import { SiteProviders } from "@/ui/providers/SiteProviders";

const POPULAR = [
  {
    title: "Set up Adire UI",
    detail: "Add it to a new app, an existing app or a monorepo.",
    href: ROUTES.docs.installation,
  },
  {
    title: "Components",
    detail: "See every component, and the utilities they use.",
    href: ROUTES.docs.components,
  },
  {
    title: "Styles",
    detail: "Compare the styles, then pick one for your theme.",
    href: "/docs/theming/styles",
  },
];

const REPORT_URL = `${GITHUB_URL}/issues/new?title=${encodeURIComponent("Broken link on the website")}`;

/** The missing page: what happened, search, and the three main ways back in. */
/* The root's not-found gets only the root layout, so this page brings the site's providers,
   frame and docs sidebar itself. */
export function NotFoundPageContent() {
  return (
    <SiteProviders>
      <SiteLayout>
        <DocsLayout nav={getDocsNav()}>
          <div className="mx-auto box-content max-w-[46rem] px-5 py-8 sm:px-10 lg:px-16 lg:py-12">
            <Badge>404</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
              Page not found
            </h1>
            <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-muted sm:text-lg">
              This page may have moved, or its address may be wrong. Search the
              docs, or start from one of these pages.
            </p>
            <div role="search" className="mt-8">
              <SearchField size="lg" className="w-full" />
            </div>
            <section className="mt-12" aria-labelledby="popular-pages">
              <h2
                id="popular-pages"
                className="text-sm font-medium text-subtle"
              >
                Popular pages
              </h2>
              <List marker="none" className="mt-4 grid gap-4 sm:grid-cols-3">
                {POPULAR.map((page) => (
                  <ListItem key={page.href}>
                    <Card
                      href={page.href}
                      variant="outline"
                      size="lg"
                      radius="xl"
                      className="h-full"
                    >
                      <CardHeader>
                        <CardTitle headingLevel={3}>{page.title}</CardTitle>
                        <CardDescription>{page.detail}</CardDescription>
                      </CardHeader>
                    </Card>
                  </ListItem>
                ))}
              </List>
            </section>
            <Separator className="mt-10" />
            <p className="mt-6 text-sm text-muted">
              Followed a link here?{" "}
              <Link
                external
                variant="underline"
                href={REPORT_URL}
                externalIcon={null}
              >
                Report a broken link on GitHub
              </Link>
            </p>
          </div>
        </DocsLayout>
      </SiteLayout>
    </SiteProviders>
  );
}
