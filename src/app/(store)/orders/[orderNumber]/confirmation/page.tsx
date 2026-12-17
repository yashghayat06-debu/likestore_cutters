import type { Metadata } from "next";
import { OrderConfirmationView } from "@/components/store/order-confirmation-view";
import { buildSeoMetadata } from "@/lib/seo";

interface ConfirmationPageProps {
  params: Promise<{ orderNumber: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ConfirmationPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber);

  return buildSeoMetadata({
    title: `Order Confirmation ${decoded}`,
    description: `Confirmation and dispatch summary for Likedesign Cutters order ${decoded}.`,
    noIndex: true,
    follow: false,
    noCache: true,
  });
}

export default async function OrderConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { orderNumber } = await params;
  return <OrderConfirmationView orderNumber={orderNumber} />;
}
