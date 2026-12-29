import { Plus } from "lucide-react";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import { ThemeModeToggle } from "@/ui/composites/theme-mode-toggle";
import { fetchStarCount } from "@/lib/server";
import { formatStarCount } from "@/lib/utils";
import { GitHubMark } from "@/ui/assets/GitHubMark";
import { NavbarLinks } from "@/ui/blocks/NavbarLinks";
import { SearchButton } from "@/ui/blocks/SearchButton";
import { SiteLogo } from "@/ui/assets/SiteLogo";
import { SiteMenu } from "@/ui/blocks/SiteMenu";
import { GITHUB_URL, NEW_TAB, ROUTES } from "@/lib/config";

export async function Navbar() {
  const stars = await fetchStarCount();
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-lg">
      <nav
        aria-label="Main"
        className="flex h-16 items-center gap-3 px-4 md:gap-6 md:px-6"
      >
        <Link
          href={ROUTES.site.home}
          className="flex items-center gap-2 rounded-md"
        >
          <SiteLogo />
        </Link>
        <NavbarLinks />
        <div className="ms-auto flex items-center gap-1.5">
          <SearchButton />
          <ThemeModeToggle
            variant="button"
            modes={["light", "dark"]}
            size="sm"
            className="hidden sm:inline-flex"
          />
          <Button
            href={GITHUB_URL}
            {...NEW_TAB}
            variant="outline"
            tone="neutral"
            size="sm"
            start={<GitHubMark />}
            className="border-border bg-surface-raised px-2.5 font-normal text-text hover:border-border-strong"
            aria-label={
              stars === null
                ? "Star Adire UI on GitHub (opens in a new tab)"
                : `Star Adire UI on GitHub, ${stars} stars (opens in a new tab)`
            }
          >
            <span className="hidden sm:inline">Star</span>
            {stars !== null && (
              <span className="font-mono text-xs text-muted tabular-nums sm:border-s sm:border-border sm:ps-2">
                {formatStarCount(stars)}
              </span>
            )}
          </Button>
          <Button
            href={ROUTES.site.builder}
            size="sm"
            start={<Plus />}
            className="hidden shadow-cta md:inline-flex"
          >
            New<span className="sr-only"> theme</span>
          </Button>
          <SiteMenu />
        </div>
      </nav>
    </header>
  );
}
