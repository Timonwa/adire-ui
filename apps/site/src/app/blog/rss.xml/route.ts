import { listPosts } from "@/lib/server";
import { SITE_NAME, SITE_URL } from "@/lib/config";

export const dynamic = "force-static";

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function GET() {
  const items = listPosts()
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}/`;
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid>${url}</guid>`,
        `      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        `      <dc:creator>${escapeXml(post.author.name)}</dc:creator>`,
        `      <category>${post.category}</category>`,
        `      <description>${escapeXml(post.description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    `    <title>${SITE_NAME} blog</title>`,
    `    <link>${SITE_URL}/blog/</link>`,
    "    <description>News, releases, and stories from building Adire UI.</description>",
    "    <language>en-us</language>",
    items,
    "  </channel>",
    "</rss>",
  ]
    .filter(Boolean)
    .join("\n");
  return new Response(`${feed}\n`, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
