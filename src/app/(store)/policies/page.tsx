import { ShieldCheck, RotateCcw, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PoliciesPage() {
  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-4xl space-y-6 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-extrabold text-[#111827]">
              Privacy, GST Billing &amp; 7-Day Defective Return Policy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-relaxed text-[#374151]">
            <div className="space-y-1.5">
              <h2 className="flex items-center gap-2 font-bold text-[#111827]">
                <RotateCcw className="h-4 w-4 text-[#0F2942]" />
                7-Day Defective Product Return Guarantee
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Manufacturing defects, transit damage, or incorrect tool specs may
                be returned within 7 days of delivery for a 100% refund or
                immediate replacement. Sealed carbide insert boxes must retain
                intact factory tamper seals unless received damaged.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="flex items-center gap-2 font-bold text-[#111827]">
                <FileText className="h-4 w-4 text-[#0F2942]" />
                GST Input Credit Invoicing
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Provide your valid 15-character GSTIN and Company Name during
                checkout or wholesale RFQ to receive compliant tax invoices split
                by CGST/SGST (9% + 9% intra-state) or IGST (18% inter-state).
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="flex items-center gap-2 font-bold text-[#111827]">
                <ShieldCheck className="h-4 w-4 text-[#0F2942]" />
                Data Privacy &amp; Payment Security
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563]">
                Customer addresses, GSTINs, and order records are encrypted in
                transit and stored solely for invoice compliance, shipping
                fulfillment, and warranty support.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
