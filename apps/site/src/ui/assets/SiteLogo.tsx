import { Image } from "@/ui/base/image";
import { cn } from "@/lib/utils";

/* The lockup is 105.48 × 30 units, so a 24px-high logo is 84.4px wide, rounded up. */
const WIDTH = 85;
const HEIGHT = 24;

/**
 * Adire UI's logo, from the files the brand generator writes into public/brand. The brand's
 * colors are fixed, so light mode shows the dark artwork and dark mode the light artwork.
 */
export function SiteLogo({ className }: { className?: string }) {
  return (
    <>
      <Image
        src="/brand/logo.svg"
        alt="Adire UI"
        width={WIDTH}
        height={HEIGHT}
        radius="none"
        fit="contain"
        shimmer={false}
        className={cn("h-6 w-[85px] dark:hidden", className)}
      />
      <Image
        src="/brand/logo-light.svg"
        alt="Adire UI"
        width={WIDTH}
        height={HEIGHT}
        radius="none"
        fit="contain"
        shimmer={false}
        className={cn("hidden h-6 w-[85px] dark:block", className)}
      />
    </>
  );
}
