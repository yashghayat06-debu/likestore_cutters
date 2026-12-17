import type { Metadata } from "next";
import { OrderConfirmationView } from "@/components/store/order-confirmation-view";
import { buildSeoMetadata } from "@/lib/seo";

interface OrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber);

  return buildSeoMetadata({
    title: `Order ${decoded}`,
    description: `Order details, payment status, and dispatch tracking for Likedesign Cutters order ${decoded}.`,
    noIndex: true,
    follow: false,
    noCache: true,
  });
}

export default async function OrderDetailPage({ params }: OrderPageProps) {
  const { orderNumber } = await params;
  return <OrderConfirmationView orderNumber={orderNumber} />;
}
