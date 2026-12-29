"use client";

import { Check, Link2 } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { XMark } from "@/ui/assets/XMark";
import {
  BlueskyMark,
  HackerNewsMark,
  LinkedInMark,
  WhatsAppMark,
} from "@/ui/assets/share-marks";
import { NEW_TAB } from "@/lib/config";
import { useCopyToClipboard } from "@/lib/hooks";

export function ShareLinks({
  url,
  title,
  className,
}: {
  url: string;
  title: string;
  className?: string;
}) {
  const { isCopied, copy } = useCopyToClipboard();
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);
  const sites = [
    {
      label: "X",
      href: `https://x.com/intent/post?text=${text}&url=${link}`,
      icon: <XMark />,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}`,
      icon: <LinkedInMark />,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${text}%20${link}`,
      icon: <WhatsAppMark />,
    },
    {
      label: "Bluesky",
      href: `https://bsky.app/intent/compose?text=${text}%20${link}`,
      icon: <BlueskyMark />,
    },
    {
      label: "Hacker News",
      href: `https://news.ycombinator.com/submitlink?u=${link}&t=${text}`,
      icon: <HackerNewsMark />,
    },
  ];
  return (
    <section aria-labelledby="share-title" className={className}>
      <h2 id="share-title" className="text-sm font-medium text-heading">
        Share this article
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {sites.map((site) => (
          <IconButton
            key={site.label}
            href={site.href}
            linkAs="a"
            {...NEW_TAB}
            label={`Share on ${site.label} (opens in a new tab)`}
            variant="outline"
            tone="neutral"
            size="sm"
          >
            {site.icon}
          </IconButton>
        ))}
        <IconButton
          label={isCopied ? "Link copied" : "Copy link"}
          variant="outline"
          tone="neutral"
          size="sm"
          onClick={() => void copy(url)}
        >
          {isCopied ? <Check /> : <Link2 />}
        </IconButton>
      </div>
    </section>
  );
}
