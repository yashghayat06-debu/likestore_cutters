import { OrderConfirmationView } from "@/components/store/order-confirmation-view";

interface OrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: OrderPageProps) {
  const { orderNumber } = await params;
  return <OrderConfirmationView orderNumber={orderNumber} />;
}
