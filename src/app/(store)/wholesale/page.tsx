"use client";

import { useState } from "react";
import {
  Factory,
  CheckCircle2,
  Send,
  BadgePercent,
  FileCheck2,
  Headset,
  ShieldCheck,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface SkuRow {
  sku: string;
  quantity: string;
}

const B2B_BENEFITS = [
  {
    icon: BadgePercent,
    title: "Bulk Tiered Discounts",
    text: "Factory-direct volume slabs on 10+ insert boxes, collet sets, and solid carbide mills.",
  },
  {
    icon: FileCheck2,
    title: "Full 18% GST Input Tax Credit",
    text: "Compliant CGST/SGST and IGST invoices with accurate HSN/SAC codes for B2B ITC.",
  },
  {
    icon: Headset,
    title: "Dedicated Account Manager",
    text: "Application engineer assistance for grade selection, chipbreakers, and scheduled stock.",
  },
  {
    icon: ShieldCheck,
    title: "Pan-India Insured Dispatch",
    text: "Shock-protected cartons shipped across 28 States & 8 UTs with real-time AWB tracking.",
  },
];

export default function WholesalePage() {
  const [form, setForm] = useState({
    contactName: "",
    companyName: "",
    gstin: "",
    phone: "",
    email: "",
    notes: "",
  });

  const [skuRows, setSkuRows] = useState<SkuRow[]>([
    { sku: "", quantity: "" },
  ]);

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const addSkuRow = () => {
    setSkuRows((prev) => [...prev, { sku: "", quantity: "" }]);
  };

  const removeSkuRow = (index: number) => {
    setSkuRows((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const updateSkuRow = (index: number, field: keyof SkuRow, value: string) => {
    setSkuRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    setReferenceId(null);

    const formattedRows = skuRows
      .filter((r) => r.sku.trim() || r.quantity.trim())
      .map(
        (r, i) =>
          `${i + 1}. SKU/Tool: ${r.sku.trim() || "Unspecified"} — Qty: ${r.quantity.trim() || "TBD"}`
      )
      .join("\n");

    const combinedRequirements = [
      formattedRows ? `Requested Items:\n${formattedRows}` : "",
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: form.contactName,
          companyName: form.companyName,
          gstin: form.gstin,
          phone: form.phone,
          email: form.email,
          requirementsText: combinedRequirements,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        inquiryId?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Please verify all required RFQ fields.");
      } else {
        setStatus("success");
        setReferenceId(data.inquiryId ?? null);
        setMessage(
          data.message ??
            "Wholesale RFQ submitted. Our B2B sales desk will send a formal GST quote shortly."
        );
        setForm({
          contactName: "",
          companyName: "",
          gstin: "",
          phone: "",
          email: "",
          notes: "",
        });
        setSkuRows([{ sku: "", quantity: "" }]);
      }
    } catch {
      setStatus("error");
      setMessage("Unable to submit wholesale inquiry right now.");
    }
  };

  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-6xl space-y-6 px-4">
        {/* Top B2B Hero & 4 Benefits */}
        <div className="rounded-md border border-[#E5E7EB] bg-[#0F2942] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <Factory className="h-7 w-7 text-[#F59E0B]" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                B2B Wholesale &amp; Bulk CNC Tooling Supply
              </h1>
              <p className="text-xs text-slate-200 sm:text-sm">
                Custom bulk quotations for CNC machine shops, automotive OEMs,
                die &amp; mold factories, and industrial distributors across
                India.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {B2B_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-md border border-white/15 bg-white/5 p-4"
                >
                  <Icon className="mb-2 h-5 w-5 text-[#F59E0B]" />
                  <h2 className="text-xs font-bold text-white">
                    {benefit.title}
                  </h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    {benefit.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RFQ Form */}
        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <CardTitle className="text-lg">
              Request Bulk Quote (RFQ)
            </CardTitle>
            <p className="text-xs text-[#6B7280]">
              Add one or more tool SKUs / ISO codes with required quantities for
              custom tiered pricing and GST proforma invoice.
            </p>
          </CardHeader>
          <CardContent className="pt-5">
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-5 text-xs"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="contactName">Contact Name *</Label>
                  <Input
                    id="contactName"
                    required
                    value={form.contactName}
                    onChange={(e) =>
                      setForm({ ...form, contactName: e.target.value })
                    }
                    placeholder="Rajesh Sharma"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyName">
                    Company / Factory Name *
                  </Label>
                  <Input
                    id="companyName"
                    required
                    value={form.companyName}
                    onChange={(e) =>
                      setForm({ ...form, companyName: e.target.value })
                    }
                    placeholder="Precision CNC Components Pvt. Ltd."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gstin">15-Digit GSTIN (Optional)</Label>
                  <Input
                    id="gstin"
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) =>
                      setForm({ ...form, gstin: e.target.value.toUpperCase() })
                    }
                    placeholder="07AABCP5678M1Z2"
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Mobile Number *</Label>
                  <Input
                    id="phone"
                    required
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="9811000002"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="email">Business Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="procurement@factory.in"
                  />
                </div>
              </div>

              {/* Dynamic SKU + Quantity Rows */}
              <div className="space-y-2.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label className="text-xs font-bold text-[#111827]">
                    Tool / SKU Line Items
                  </Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={addSkuRow}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add SKU Row
                  </Button>
                </div>

                <div className="space-y-2">
                  {skuRows.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
                    >
                      <div className="sm:col-span-7">
                        <Input
                          value={row.sku}
                          onChange={(e) =>
                            updateSkuRow(idx, "sku", e.target.value)
                          }
                          placeholder="SKU / ISO Code (e.g. TBK-11IR-15ISO-PK10 or ER32 10mm)"
                          className="bg-white font-mono text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <Input
                          value={row.quantity}
                          onChange={(e) =>
                            updateSkuRow(idx, "quantity", e.target.value)
                          }
                          placeholder="Qty (e.g. 25 Boxes)"
                          className="bg-white text-xs"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={skuRows.length === 1}
                          onClick={() => removeSkuRow(idx)}
                          className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] disabled:opacity-30 cursor-pointer"
                          aria-label="Remove SKU row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notes">
                  Additional Specifications, Material Grades or Delivery Notes
                </Label>
                <textarea
                  id="notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Specify target workpiece material (SS304, P20, Cast Iron), delivery timeline, or monthly blanket PO requirements..."
                  className="w-full rounded-md border border-[#E5E7EB] bg-white p-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>

              {message && (
                <div
                  className={`rounded-md border px-4 py-3 text-xs font-medium ${
                    status === "success"
                      ? "border-[#10B981]/40 bg-[#ECFDF5] text-[#065F46]"
                      : "border-[#EF4444]/40 bg-[#FEE2E2] text-[#991B1B]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {status === "success" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{message}</span>
                  </div>
                  {referenceId && (
                    <p className="mt-1 font-mono font-bold">
                      RFQ Reference ID: {referenceId}
                    </p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={status === "submitting"}
                className="w-full sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {status === "submitting"
                  ? "Submitting RFQ..."
                  : "Submit Bulk Quote Request"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
