import {
  OG_IMAGE_SIZE,
  renderStorefrontOgResponse,
} from "@/components/seo/og-card";
import { DEFAULT_TITLE } from "@/lib/seo";

export const alt = DEFAULT_TITLE;
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderStorefrontOgResponse();
}
