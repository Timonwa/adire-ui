import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { SiteLogo } from "@/ui/assets/SiteLogo";
import { GitHubMark } from "@/ui/assets/GitHubMark";
import { XMark } from "@/ui/assets/XMark";
import {
  AUTHOR_URL,
  GITHUB_URL,
  LICENSE_URL,
  NEW_TAB,
  SITE_NAME,
  X_URL,
  ROUTES,
} from "@/lib/config";
import { FOOTER_COLUMNS } from "@/lib/constants";

function SocialLinks() {
  return (
    <span className="flex items-center gap-1">
      <IconButton
        href={GITHUB_URL}
        {...NEW_TAB}
        label="Adire UI on GitHub (opens in a new tab)"
        variant="ghost"
        tone="neutral"
        size="xs"
      >
        <GitHubMark />
      </IconButton>
      <IconButton
        href={X_URL}
        {...NEW_TAB}
        label="Adire UI on X (opens in a new tab)"
        variant="ghost"
        tone="neutral"
        size="xs"
      >
        <XMark />
      </IconButton>
    </span>
  );
}

/** The one touch a list of plain links needs: which one the pointer is on. */
export const FOOTER_LINK = "hover:underline";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-6 py-14 text-sm sm:grid-cols-3 lg:grid-cols-6">
        <div className="col-span-2 sm:col-span-3 lg:col-span-2">
          <Link href={ROUTES.site.home} className="inline-flex rounded-md">
            <SiteLogo />
          </Link>
          <p className="mt-2 max-w-xs text-muted">
            React components you own, for Tailwind CSS v4. Named after adire,
            the indigo-dyed cloth Yoruba women make in Nigeria.
          </p>
          <div className="mt-4 -ms-1.5">
            <SocialLinks />
          </div>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-medium text-heading">{column.title}</h2>
            <List marker="none" size="sm" className="mt-3 gap-2 text-muted">
              {column.links.map((link) => (
                <ListItem key={link.title}>
                  {link.external ? (
                    <Link
                      external
                      variant="plain"
                      href={link.href}
                      externalIcon={null}
                      className={FOOTER_LINK}
                    >
                      {link.title}
                    </Link>
                  ) : (
                    <Link href={link.href} className={FOOTER_LINK}>
                      {link.title}
                    </Link>
                  )}
                </ListItem>
              ))}
            </List>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 border-t border-border px-6 py-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {SITE_NAME}. Open source under the{" "}
          <Link
            external
            variant="underline"
            href={LICENSE_URL}
            externalIcon={null}
          >
            MIT license
          </Link>
          .
        </p>
        <p>
          Made with{" "}
          <span role="img" aria-label="love">
            💜
          </span>{" "}
          by{" "}
          <Link
            external
            variant="underline"
            href={AUTHOR_URL}
            externalIcon={null}
          >
            Timonwa
          </Link>
        </p>
      </div>
    </footer>
  );
}
