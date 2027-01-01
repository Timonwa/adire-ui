import { Link } from "@/ui/base/link";
import { SitePage } from "@/ui/layouts/SitePage";
import { GITHUB_URL } from "@/lib/config";
import { fetchReleases } from "@/lib/server";
import { ReleaseList } from "./ReleaseList";

export async function ChangelogPageContent() {
  const releases = await fetchReleases();

  return (
    <SitePage
      title="Changelog"
      description="What changed in each release of the CLI and the components."
    >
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
    </SitePage>
  );
}
