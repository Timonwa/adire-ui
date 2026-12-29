import { SHARE_IMAGE_SIZE, shareImage } from "@/components/share/share-image";

export const dynamic = "force-static";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Adire UI theme builder";

export default function ShareImage() {
  return shareImage({
    eyebrow: "Theme builder",
    title: "Pick colors, fonts and a style, then install your theme",
  });
}
