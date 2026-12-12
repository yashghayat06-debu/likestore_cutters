import Link from "next/link";
import { CreditCard } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function txStatusVariant(status: string) {
  if (status === "CAPTURED") return "inStock" as const;
  if (status === "FAILED") return "soldOut" as const;
  if (status.includes("REFUND")) return "newArrival" as const;
  return "secondary" as const;
}

export default async function AdminTransactionsPage() {
  await requireAdminPage("/admin/transactions");

  const transactions = await prisma.paymentTransaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      order: {
        select: {
          orderNumber: true,
          customerName: true,
          customerEmail: true,
          paymentMethod: true,
        },
      },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#111827] sm:text-2xl">
          <CreditCard className="h-5 w-5 text-[#D97706]" />
          Payment &amp; Refund Transaction Ledger
        </h1>
        <p className="text-xs text-[#6B7280]">
          Authoritative gateway audit trail across Razorpay online captures,
          webhooks, failures, COD collections, and admin refunds
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Date (IST)</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Provider / Method</th>
                  <th className="px-4 py-3">Gateway References</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {transactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[#6B7280]"
                    >
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FAF6E8]/40">
                      <td className="px-4 py-3 whitespace-nowrap text-[#4B5563]">
                        {new Date(tx.createdAt).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders?orderNumber=${encodeURIComponent(
                            tx.order.orderNumber
                          )}`}
                          className="font-mono font-bold text-[#111827] underline hover:text-[#D97706]"
                        >
                          {tx.order.orderNumber}
                        </Link>
                        <p className="text-[11px] text-[#6B7280]">
                          {tx.order.customerName}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-[#111827]">
                          {tx.provider}
                        </span>
                        <p className="text-[11px] text-[#6B7280]">
                          {tx.method ?? tx.order.paymentMethod}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#374151] space-y-0.5">
                        {tx.gatewayOrderId && (
                          <p>Order: {tx.gatewayOrderId}</p>
                        )}
                        {tx.gatewayPaymentId && (
                          <p>Pay: {tx.gatewayPaymentId}</p>
                        )}
                        {tx.refundId && (
                          <p className="text-[#92400E]">
                            Refund: {tx.refundId} (
                            {formatINR(tx.refundAmount)})
                          </p>
                        )}
                        {tx.failureReason && (
                          <p className="text-[#991B1B] font-sans">
                            Note: {tx.failureReason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#111827]">
                        {formatINR(tx.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={txStatusVariant(tx.status)}>
                          {tx.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
