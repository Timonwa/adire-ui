import {
  AUTHOR_URL,
  GITHUB_URL,
  LICENSE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  X_URL,
} from "@/lib/config";
import type { BlogPost } from "@/lib/types";
import { toPageUrl } from "@/lib/utils";

const CONTEXT = "https://schema.org";
const WEBSITE_ID = `${SITE_URL}/#website`;

const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/apple-icon.png`,
  sameAs: [GITHUB_URL, X_URL],
};

const FREE = { "@type": "Offer", price: "0", priceCurrency: "USD" };

export const HOME_DATA = {
  "@context": CONTEXT,
  "@graph": [
    ORGANIZATION,
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": ORGANIZATION["@id"] },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      license: LICENSE_URL,
      isAccessibleForFree: true,
      offers: FREE,
      author: { "@type": "Person", url: AUTHOR_URL, name: "Timonwa" },
      publisher: { "@id": ORGANIZATION["@id"] },
    },
  ],
};

export function toBuilderData(name: string, description: string) {
  return {
    "@context": CONTEXT,
    "@type": "WebApplication",
    name,
    description,
    url: toPageUrl("/builder"),
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: FREE,
    publisher: ORGANIZATION,
  };
}

export function toDocsPageData({
  title,
  description,
  href,
  image,
  lastModified,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  lastModified: string | null;
}) {
  return {
    "@context": CONTEXT,
    "@type": "TechArticle",
    headline: title,
    description,
    url: toPageUrl(href),
    mainEntityOfPage: toPageUrl(href),
    image: `${SITE_URL}/og/${image}.png`,
    ...(lastModified && { dateModified: lastModified }),
    inLanguage: "en",
    author: ORGANIZATION,
    publisher: ORGANIZATION,
  };
}

export function toPostData(post: BlogPost, lastModified: string) {
  const url = toPageUrl(`/blog/${post.slug}`);
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}/og/blog/${post.slug}.png`,
    datePublished: post.date,
    dateModified: lastModified,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: post.author.name,
      url: `https://x.com/${post.author.x}`,
    },
    publisher: ORGANIZATION,
  };
}

export interface Crumb {
  label: string;
  href?: string;
}

/* Google rejects a path where a step before the last has no address, or with only one step. */
export function toBreadcrumbData(crumbs: Crumb[]) {
  const steps = crumbs.filter(
    (crumb, index) => crumb.href || index === crumbs.length - 1,
  );
  if (steps.length < 2) return null;
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.label,
      ...(step.href && { item: toPageUrl(step.href) }),
    })),
  };
}
