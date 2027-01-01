import { Link } from "@/ui/base/link";
import { DocsDescription, DocsTitle } from "@/ui/base/docs";
import { GITHUB_URL } from "@/lib/config";
import { fetchReleases } from "@/lib/server";
import { ReleaseList } from "./ReleaseList";

export async function ChangelogPageContent() {
  const releases = await fetchReleases();

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24">
      <DocsTitle>Changelog</DocsTitle>
      <DocsDescription>
        What changed in each release of the CLI and the components.
      </DocsDescription>
      <ReleaseList releases={releases} />
      <p className="mt-12 text-muted">
        <Link
          external
          variant="underline"
          href={`${GITHUB_URL}/releases`}
          externalIcon={null}
        >
          Every release on GitHub
        </Link>
      </p>
    </div>
  );
}
