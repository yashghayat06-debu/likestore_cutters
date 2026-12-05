"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  PhoneCall,
  Mail,
  CheckCircle2,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface AdminWholesaleRow {
  id: string;
  contactName: string;
  companyName: string;
  gstin: string | null;
  phone: string;
  email: string;
  requirementsText: string;
  status: "NEW" | "QUOTED" | "CLOSED";
  createdAt: string;
}

interface WholesaleManagerClientProps {
  initialInquiries: AdminWholesaleRow[];
}

function getStatusVariant(status: AdminWholesaleRow["status"]) {
  if (status === "NEW") return "newArrival" as const;
  if (status === "QUOTED") return "inStock" as const;
  return "secondary" as const;
}

export function WholesaleManagerClient({
  initialInquiries,
}: WholesaleManagerClientProps) {
  const router = useRouter();
  const [inquiries, setInquiries] =
    useState<AdminWholesaleRow[]>(initialInquiries);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "NEW" | "QUOTED" | "CLOSED"
  >("ALL");
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "ALL" && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.companyName.toLowerCase().includes(q) ||
        inq.contactName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.phone.includes(q) ||
        (inq.gstin?.toLowerCase().includes(q) ?? false) ||
        inq.requirementsText.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, query]);

  const handleUpdateStatus = async (
    inquiry: AdminWholesaleRow,
    nextStatus: AdminWholesaleRow["status"]
  ) => {
    setSavingId(inquiry.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/wholesale/${inquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as {
        inquiry?: { status: AdminWholesaleRow["status"] };
      };
      if (res.ok && data.inquiry) {
        setInquiries((prev) =>
          prev.map((row) =>
            row.id === inquiry.id
              ? { ...row, status: data.inquiry!.status }
              : row
          )
        );
        setToast(
          `Marked RFQ from ${inquiry.companyName} as ${data.inquiry.status}.`
        );
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
          Wholesale RFQs &amp; B2B Quotes
        </h1>
        <p className="text-xs text-[#6B7280]">
          Review bulk workshop quote requests and move inquiries from NEW → QUOTED → CLOSED
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-md border border-[#10B981]/40 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, GSTIN, SKU codes, or contact..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "NEW", "QUOTED", "CLOSED"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "border-[#0F2942] bg-[#0F2942] text-white"
                    : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filtered.map((inq) => (
          <Card key={inq.id}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#0F2942]" />
                    <h2 className="text-sm font-bold text-[#111827]">
                      {inq.companyName}
                    </h2>
                    <Badge variant={getStatusVariant(inq.status)}>
                      {inq.status}
                    </Badge>
                    {inq.gstin && (
                      <Badge variant="outline" className="font-mono">
                        GSTIN: {inq.gstin}
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4B5563]">
                    <span>
                      Contact: <strong className="text-[#111827]">{inq.contactName}</strong>
                    </span>
                    <a
                      href={`tel:+91${inq.phone}`}
                      className="inline-flex items-center gap-1 font-medium text-[#0F2942] hover:underline"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      +91-{inq.phone}
                    </a>
                    <a
                      href={`mailto:${inq.email}`}
                      className="inline-flex items-center gap-1 font-medium text-[#0F2942] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {inq.email}
                    </a>
                    <span className="text-[11px] text-[#6B7280]">
                      Submitted {new Date(inq.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs whitespace-pre-line text-[#111827]">
                    {inq.requirementsText}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                  <span className="text-[11px] font-semibold uppercase text-[#6B7280]">
                    Workflow Status
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(["NEW", "QUOTED", "CLOSED"] as const).map((next) => (
                      <Button
                        key={next}
                        type="button"
                        size="sm"
                        variant={inq.status === next ? "default" : "outline"}
                        disabled={savingId === inq.id}
                        onClick={() => void handleUpdateStatus(inq, next)}
                      >
                        {next}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filtered.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-xs text-[#6B7280]">
              No wholesale inquiries match the selected status/search filter.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
