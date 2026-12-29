import { SHARE_IMAGE_SIZE, shareImage } from "@/components/share/share-image";

export const dynamic = "force-static";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Adire UI Showcase";

export default function ShareImage() {
  return shareImage({
    eyebrow: "Showcase",
    title: "Projects built with Adire UI",
  });
}
