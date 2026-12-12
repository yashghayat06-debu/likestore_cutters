"use client";

import { useMemo, useState } from "react";
import { Search, ShieldCheck, ShieldOff, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";

export interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  gstin: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  isActive: boolean;
  orderCount: number;
  totalSpend: number;
  createdAt: string;
}

interface CustomersManagerClientProps {
  initialCustomers: AdminCustomerRow[];
}

export function CustomersManagerClient({
  initialCustomers,
}: CustomersManagerClientProps) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").includes(q) ||
        (c.companyName ?? "").toLowerCase().includes(q) ||
        (c.gstin ?? "").toLowerCase().includes(q)
    );
  }, [customers, query]);

  const toggleActive = async (customer: AdminCustomerRow) => {
    setBusyId(customer.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !customer.isActive }),
      });
      if (!res.ok) {
        setFeedback("Failed to update customer account status.");
        return;
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id ? { ...c, isActive: !customer.isActive } : c
        )
      );
      setFeedback(
        `${customer.email} is now ${!customer.isActive ? "ACTIVE" : "SUSPENDED"}.`
      );
    } catch {
      setFeedback("Network error updating customer.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#111827] sm:text-2xl">
          <Users className="h-5 w-5 text-[#D97706]" />
          Customer &amp; B2B Accounts ({customers.length})
        </h1>
        <p className="text-xs text-[#6B7280]">
          Inspect buyer verification, company GSTINs, order totals, and suspend
          abusive accounts
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#065F46]">
          {feedback}
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer name, email, mobile, company, or GSTIN..."
              className="pl-9 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Company / GSTIN</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Lifetime Spend</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[#6B7280]"
                    >
                      No customers matched your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((customer) => (
                    <tr key={customer.id} className="hover:bg-[#FAF6E8]/40">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#111827]">
                          {customer.name}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">
                          {customer.email}
                        </p>
                        {customer.phone && (
                          <p className="font-mono text-[10px] text-[#6B7280]">
                            +91-{customer.phone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#111827]">
                          {customer.companyName ?? "Retail Buyer"}
                        </p>
                        {customer.gstin && (
                          <p className="font-mono text-[10px] font-semibold text-[#D97706]">
                            {customer.gstin}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={
                              customer.emailVerified ? "inStock" : "secondary"
                            }
                            className="text-[10px]"
                          >
                            {customer.emailVerified
                              ? "Email Verified"
                              : "Email Unverified"}
                          </Badge>
                          {customer.phoneVerified && (
                            <Badge variant="outline" className="text-[10px]">
                              Phone OTP
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">
                        {customer.orderCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#111827]">
                        {formatINR(customer.totalSpend)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={customer.isActive ? "inStock" : "soldOut"}
                        >
                          {customer.isActive ? "Active" : "Suspended"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm" className="h-7 px-2 text-xs"
                          variant={customer.isActive ? "outline" : "default"}
                          disabled={busyId === customer.id}
                          onClick={() => void toggleActive(customer)}
                        >
                          {customer.isActive ? (
                            <>
                              <ShieldOff className="h-3 w-3 text-[#DC2626]" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3" />
                              Activate
                            </>
                          )}
                        </Button>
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
