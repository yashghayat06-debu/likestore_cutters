"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

export interface AdminContactTicketRow {
  id: string;
  ticketNumber: string;
  name: string;
  email: string;
  phone: string | null;
  orderNumber: string | null;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
}

interface WholesaleManagerClientProps {
  initialInquiries: AdminWholesaleRow[];
  initialTickets: AdminContactTicketRow[];
}

function getStatusVariant(status: AdminWholesaleRow["status"]) {
  if (status === "NEW") return "newArrival" as const;
  if (status === "QUOTED") return "inStock" as const;
  return "secondary" as const;
}

function getTicketVariant(status: AdminContactTicketRow["status"]) {
  if (status === "OPEN") return "newArrival" as const;
  if (status === "IN_PROGRESS") return "outline" as const;
  return "inStock" as const;
}

export function WholesaleManagerClient({
  initialInquiries,
  initialTickets,
}: WholesaleManagerClientProps) {
  const router = useRouter();
  const [inquiries, setInquiries] =
    useState<AdminWholesaleRow[]>(initialInquiries);
  const [tickets, setTickets] =
    useState<AdminContactTicketRow[]>(initialTickets);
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
        (inq.gstin?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [inquiries, statusFilter, query]);

  const updateRfqStatus = async (
    inq: AdminWholesaleRow,
    nextStatus: AdminWholesaleRow["status"]
  ) => {
    setSavingId(inq.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/wholesale/${inq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      setInquiries((prev) =>
        prev.map((row) =>
          row.id === inq.id ? { ...row, status: nextStatus } : row
        )
      );
      setToast(`${inq.companyName} RFQ marked ${nextStatus}.`);
      router.refresh();
    } finally {
      setSavingId(null);
    }
  };

  const updateTicketStatus = async (
    ticket: AdminContactTicketRow,
    nextStatus: AdminContactTicketRow["status"]
  ) => {
    setSavingId(ticket.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      setTickets((prev) =>
        prev.map((row) =>
          row.id === ticket.id ? { ...row, status: nextStatus } : row
        )
      );
      setToast(`Ticket ${ticket.ticketNumber} marked ${nextStatus}.`);
      router.refresh();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
          Wholesale RFQs &amp; Customer Support Desk
        </h1>
        <p className="text-xs text-[#6B7280]">
          Review bulk workshop quotation requests and resolve incoming support
          tickets
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-lg border border-[#10B981]/40 bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <Tabs defaultValue="rfq">
        <TabsList>
          <TabsTrigger value="rfq" className="gap-1.5 text-xs">
            <Building2 className="h-3.5 w-3.5" />
            Wholesale RFQs ({inquiries.length})
          </TabsTrigger>
          <TabsTrigger value="tickets" className="gap-1.5 text-xs">
            <MessageSquare className="h-3.5 w-3.5" />
            Support Tickets ({tickets.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rfq" className="mt-4 space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search company, contact, mobile, or GSTIN..."
                  className="pl-9 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "NEW", "QUOTED", "CLOSED"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      statusFilter === st
                        ? "border-[#111827] bg-[#FFD400] text-[#111827]"
                        : "border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#FAF6E8]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {filtered.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-xs text-[#6B7280]">
                  No wholesale inquiries found matching the filter.
                </CardContent>
              </Card>
            ) : (
              filtered.map((inq) => (
                <Card key={inq.id}>
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#D97706]" />
                        <h3 className="text-sm font-bold text-[#111827]">
                          {inq.companyName}
                        </h3>
                        <Badge variant={getStatusVariant(inq.status)}>
                          {inq.status}
                        </Badge>
                        {inq.gstin && (
                          <span className="rounded bg-[#FAF6E8] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#111827]">
                            GSTIN: {inq.gstin}
                          </span>
                        )}
                      </div>
                      <p className="text-[#4B5563]">
                        Contact: <strong>{inq.contactName}</strong> ·{" "}
                        {new Date(inq.createdAt).toLocaleString("en-IN")}
                      </p>
                      <div className="flex flex-wrap gap-4 text-[11px]">
                        <a
                          href={`mailto:${inq.email}`}
                          className="inline-flex items-center gap-1 font-medium text-[#111827] hover:text-[#D97706] hover:underline"
                        >
                          <Mail className="h-3 w-3" />
                          {inq.email}
                        </a>
                        <a
                          href={`tel:+91${inq.phone}`}
                          className="inline-flex items-center gap-1 font-medium text-[#111827] hover:text-[#D97706] hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          +91-{inq.phone}
                        </a>
                      </div>
                      <p className="mt-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs leading-relaxed text-[#374151]">
                        {inq.requirementsText}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {(["NEW", "QUOTED", "CLOSED"] as const).map((st) => (
                        <Button
                          key={st}
                          type="button"
                          size="sm" className="h-7 px-2 text-xs"
                          variant={inq.status === st ? "default" : "outline"}
                          disabled={savingId === inq.id || inq.status === st}
                          onClick={() => void updateRfqStatus(inq, st)}
                        >
                          Mark {st}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="tickets" className="mt-4 space-y-4">
          {tickets.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-[#6B7280]">
                No customer support tickets submitted yet.
              </CardContent>
            </Card>
          ) : (
            tickets.map((ticket) => (
              <Card key={ticket.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#111827]">
                        {ticket.ticketNumber}
                      </span>
                      <Badge variant={getTicketVariant(ticket.status)}>
                        {ticket.status}
                      </Badge>
                      {ticket.orderNumber && (
                        <span className="rounded bg-[#FAF6E8] px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                          Order: {ticket.orderNumber}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#111827]">
                      {ticket.subject}
                    </h3>
                    <p className="text-[#4B5563]">
                      From: <strong>{ticket.name}</strong> ({ticket.email}
                      {ticket.phone ? ` · +91-${ticket.phone}` : ""}) ·{" "}
                      {new Date(ticket.createdAt).toLocaleString("en-IN")}
                    </p>
                    <p className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-xs text-[#374151]">
                      {ticket.message}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {(["OPEN", "IN_PROGRESS", "RESOLVED"] as const).map((st) => (
                      <Button
                        key={st}
                        type="button"
                        size="sm" className="h-7 px-2 text-xs"
                        variant={ticket.status === st ? "default" : "outline"}
                        disabled={
                          savingId === ticket.id || ticket.status === st
                        }
                        onClick={() => void updateTicketStatus(ticket, st)}
                      >
                        {st}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
