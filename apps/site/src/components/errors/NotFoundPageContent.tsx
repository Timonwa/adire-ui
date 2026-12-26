import { getDocsNav } from "@/lib/server";
import { ExternalLink } from "@/ui/base/external-link";
import { Link } from "@/ui/base/link";
import { GITHUB_URL, ROUTES } from "@/lib/config";
import { SearchField } from "@/ui/components/docs";
import { DocsLayout } from "@/ui/layouts/DocsLayout";
import { SiteLayout } from "@/ui/layouts/SiteLayout";
import { SiteProviders } from "@/ui/providers/SiteProviders";

const POPULAR = [
  {
    title: "Get started",
    detail: "Installation guides for every framework.",
    href: ROUTES.docs.installation,
  },
  {
    title: "Components",
    detail: "Every component, in base and components, and every utility.",
    href: ROUTES.docs.catalog,
  },
  {
    title: "Styles",
    detail: "The styles, example screens and theme builder.",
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
            <p className="inline-flex items-center rounded-md bg-neutral-soft px-2 py-0.5 font-mono text-xs font-medium text-muted">
              404
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
              Page not found
            </h1>
            <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-muted sm:text-lg">
              The page you asked for may have moved, or it never existed. Search
              the docs or start from one of the pages below.
            </p>
            <div role="search" className="mt-8">
              <SearchField />
            </div>
            <section className="mt-12" aria-labelledby="popular-pages">
              <h2
                id="popular-pages"
                className="text-sm font-medium text-subtle"
              >
                Popular pages
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {POPULAR.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      className="flex h-full flex-col rounded-xl border border-border bg-surface-raised p-5 transition-colors hover:border-border-strong"
                    >
                      <span className="font-semibold text-heading">
                        {page.title}
                      </span>
                      <span className="mt-1 text-sm text-muted">
                        {page.detail}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <p className="mt-10 border-t border-border pt-6 text-sm text-muted">
              Followed a link here?{" "}
              <ExternalLink
                variant="none"
                href={REPORT_URL}
                hideIcon
                className="font-medium text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text"
              >
                Report a broken link on GitHub
              </ExternalLink>
            </p>
          </div>
        </DocsLayout>
      </SiteLayout>
    </SiteProviders>
  );
}
