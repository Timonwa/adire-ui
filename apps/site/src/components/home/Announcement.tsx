import { ArrowRight } from "lucide-react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { ANNOUNCEMENT } from "@/lib/constants";
import { PRESET_SWATCHES } from "@/lib/utils";

/** The news above the home page's title, as a link. */
export function Announcement() {
  return (
    <Button
      href={ANNOUNCEMENT.href}
      variant="outline"
      tone="neutral"
      radius="full"
      start={
        <Badge variant="solid" tone="primary">
          New
        </Badge>
      }
      end={
        <ArrowRight
          aria-hidden="true"
          className="transition-transform duration-base motion-safe:group-hover:translate-x-1"
        />
      }
      className="group mb-8 bg-surface-raised ps-2 shadow-1"
    >
      <span className="flex items-center gap-2">
        {ANNOUNCEMENT.presets.length > 0 && (
          <span aria-hidden="true" className="flex -space-x-1">
            {ANNOUNCEMENT.presets.map((preset) => (
              <span
                key={preset}
                className="size-3.5 rounded-full border-2 border-surface-raised"
                style={{ background: PRESET_SWATCHES[preset] }}
              />
            ))}
          </span>
        )}
        {ANNOUNCEMENT.text}
      </span>
    </Button>
  );
}
