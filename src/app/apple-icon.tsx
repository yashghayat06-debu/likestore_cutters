import { renderBrandIconResponse } from "@/components/seo/og-card";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return renderBrandIconResponse(180);
}
