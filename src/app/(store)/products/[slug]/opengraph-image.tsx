import {
  OG_IMAGE_SIZE,
  renderProductOgResponse,
} from "@/components/seo/og-card";

export const alt = "Likedesign Cutters Industrial CNC Tool";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return renderProductOgResponse(slug);
}
