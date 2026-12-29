import { SITE_DESCRIPTION } from "@/lib/config";
import { SHARE_IMAGE_SIZE, shareImage } from "@/components/share/share-image";

export const dynamic = "force-static";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Adire UI";

export default function ShareImage() {
  return shareImage({ title: SITE_DESCRIPTION });
}
