import { OrderConfirmationView } from "@/components/store/order-confirmation-view";

interface ConfirmationPageProps {
  params: Promise<{ orderNumber: string }>;
}

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { orderNumber } = await params;
  return <OrderConfirmationView orderNumber={orderNumber} />;
}
