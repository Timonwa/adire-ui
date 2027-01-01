import { toCategoryTitle } from "@/lib/constants";
import {
  getDocsPageSource,
  getPagePlace,
  getPost,
  listDocsSlugs,
  listPosts,
} from "@/lib/server";
import {
  fromShareImageName,
  toShareImageName,
} from "@/components/share/docs-share-image";
import { shareImage } from "@/components/share/share-image";

export const dynamic = "force-static";
export const dynamicParams = false;

type ShareImageContent = Parameters<typeof shareImage>[0];

/* The share images are written here, not in opengraph-image files, because the static export saves
   those with no .png ending, and hosts then don't serve them as images. */
const PAGE_IMAGES: Record<string, ShareImageContent> = {
  home: { badge: "For Tailwind CSS", title: "React components you own" },
  builder: { badge: "Theme builder", title: "Build your own theme" },
  changelog: { badge: "Changelog", title: "What’s new in Adire UI" },
  blog: { badge: "Blog", title: "News and releases from Adire UI" },
  showcase: { badge: "Showcase", title: "Built with Adire UI" },
};

/* Docs pages whose own title, such as "Overview" or "Base", says too little away from the sidebar. */
const DOCS_IMAGES: Record<string, ShareImageContent> = {
  "": { badge: "Docs", title: "Introduction to Adire UI" },
  components: { badge: "Components", title: "All components and utilities" },
  base: { badge: "Components", title: "Base components" },
  composites: { badge: "Components", title: "Composite components" },
  utilities: { badge: "Components", title: "Hooks and helpers" },
  guides: { badge: "Docs", title: "Guides to common tasks" },
  cli: { badge: "Docs", title: "The Adire UI CLI" },
  firebase: { badge: "Docs", title: "Components for Firebase" },
};

/* The tiers' sidebar names, in words that stand on their own. */
const TIER_BADGES: Record<string, string> = {
  Base: "Base components",
  Composites: "Composite components",
};

export function generateStaticParams() {
  return [
    ...Object.keys(PAGE_IMAGES),
    ...listPosts().map((post) => `blog/${post.slug}`),
    ...listDocsSlugs().map((slug) => `docs/${toShareImageName(slug)}`),
  ].map((name) => ({ image: `${name}.png`.split("/") }));
}

function getPostImage(slug: string): ShareImageContent | undefined {
  const post = getPost(slug);
  if (!post) return undefined;
  return { badge: toCategoryTitle(post.category), title: post.title };
}

function getDocsImage(name: string): ShareImageContent | undefined {
  const slug = fromShareImageName(name);
  if (DOCS_IMAGES[slug]) return DOCS_IMAGES[slug];
  const source = getDocsPageSource(slug);
  if (!source) return undefined;
  const group = getPagePlace(`/docs/${slug}`).group?.title ?? "Docs";
  return { badge: TIER_BADGES[group] ?? group, title: source.title };
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/[...image]">,
) {
  const [section = "", page] = (await params).image
    .join("/")
    .replace(/\.png$/, "")
    .split("/");
  const content =
    page === undefined
      ? PAGE_IMAGES[section]
      : section === "blog"
        ? getPostImage(page)
        : getDocsImage(page);
  if (!content) return new Response("Not found", { status: 404 });
  return shareImage(content);
}
