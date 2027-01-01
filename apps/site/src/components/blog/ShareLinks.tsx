import { useId } from "react";
import { CopyButton } from "@/ui/base/copy-button";
import { IconButton } from "@/ui/base/icon-button";
import { XMark } from "@/ui/assets/XMark";
import {
  BlueskyMark,
  FacebookMark,
  LinkedInMark,
  WhatsAppMark,
} from "@/ui/assets/share-marks";
import { NEW_TAB } from "@/lib/config";

export function ShareLinks({
  url,
  title,
  className,
}: {
  url: string;
  title: string;
  className?: string;
}) {
  /* A post shows these twice, one for narrow screens and one for wide. */
  const titleId = useId();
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
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${link}`,
      icon: <FacebookMark />,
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
  ];
  return (
    <section aria-labelledby={titleId} className={className}>
      <h2 id={titleId} className="text-sm font-medium text-heading">
        Share this post
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <CopyButton
          value={url}
          labels={{ copy: "Copy link", copied: "Link copied" }}
          variant="outline"
        />
        {sites.map((site) => (
          <IconButton
            key={site.label}
            href={site.href}
            linkAs="a"
            {...NEW_TAB}
            label={`Share on ${site.label} (opens in a new tab)`}
            variant="outline"
            size="sm"
          >
            {site.icon}
          </IconButton>
        ))}
      </div>
    </section>
  );
}
