"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  PhoneCall,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface ContactUsClientProps {
  legalCompanyName?: string;
  address?: string;
  phone?: string;
  email?: string;
  whatsappNumber?: string;
  operatingHours?: string;
}

export function ContactUsClient({
  legalCompanyName = "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
  address = "B-410, 4th Floor, Jasmin Spring Garden, Phase II, Gat No. 191, Borhadewadi, Moshi, Alandi, Pune, Maharashtra - 412105",
  phone = "+91-9611025054",
  email = "Thelikedesign@gmail.com",
  whatsappNumber = "919611025054",
  operatingHours = "Monday – Saturday: 10:00 AM to 7:00 PM IST",
}: ContactUsClientProps) {
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    orderNumber: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    setTicketId(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        ticketId?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Please verify all fields.");
      } else {
        setStatus("success");
        setTicketId(data.ticketId ?? null);
        setFeedback(data.message ?? "Message submitted successfully.");
        setForm({
          name: "",
          email: "",
          phone: "",
          orderNumber: "",
          subject: "",
          message: "",
        });
      }
    } catch {
      setStatus("error");
      setFeedback("Unable to send message right now.");
    }
  };

  return (
    <div className="bg-[#F9FAFB] py-8">
      <div className="mx-auto max-w-6xl space-y-6 px-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Business Contact Card */}
          <Card className="lg:col-span-5">
            <CardHeader className="border-b border-[#E5E7EB]">
              <h1 className="text-xl font-extrabold leading-snug tracking-tight text-[#111827]">
                Contact Likedesign Cutters Support
              </h1>
            </CardHeader>
            <CardContent className="space-y-5 pt-5 text-xs sm:text-sm text-[#374151]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-bold text-[#111827]">
                    Registered Office &amp; Dispatch Warehouse
                  </p>
                  <p className="text-xs leading-relaxed text-[#4B5563]">
                    {legalCompanyName}, {address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-bold text-[#111827]">Support &amp; Sales Email</p>
                  <a
                    href={`mailto:${email}`}
                    className="text-xs font-semibold text-[#111827] hover:text-[#D97706] hover:underline"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-bold text-[#111827]">Tooling Helpline</p>
                  <a
                    href={telHref}
                    className="text-xs font-semibold text-[#111827] hover:text-[#D97706] hover:underline"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-bold text-[#111827]">Business Hours</p>
                  <p className="text-xs text-[#4B5563]">{operatingHours}</p>
                </div>
              </div>

              <div className="rounded-md border border-[#F59E0B]/40 bg-[#FEF3C7]/60 p-3 text-xs text-[#92400E]">
                <p className="flex items-start gap-2 font-medium">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>Order Support Reminder:</strong> Always include your
                    Order Number (e.g.{" "}
                    <span className="font-mono font-bold">#LSC1001</span>) for
                    faster dispatch or GST invoice assistance.
                  </span>
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Button asChild>
                  <a href={telHref}>
                    <PhoneCall className="h-4 w-4" />
                    Direct Call ({phone})
                  </a>
                </Button>
                <Button
                  className="bg-[#10B981] text-white hover:bg-[#059669]"
                  asChild
                >
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=Hello%20Likedesign%20Cutters%20Support%2C%20I%20need%20help%20with%20CNC%20tooling.`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/wholesale">Looking for Bulk Quote? Go to Wholesale RFQ</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Right Contact Form */}
          <Card className="lg:col-span-7">
            <CardHeader className="border-b border-[#E5E7EB]">
              <CardTitle className="text-lg">
                Send a Support or Technical Inquiry
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <form
                onSubmit={(e) => void handleSubmit(e)}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cntName">Your Name *</Label>
                    <Input
                      id="cntName"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Rajesh Sharma"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cntEmail">Email Address *</Label>
                    <Input
                      id="cntEmail"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="engineer@company.in"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cntPhone">10-Digit Mobile *</Label>
                    <Input
                      id="cntPhone"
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
                  <div className="space-y-1.5">
                    <Label htmlFor="cntOrder">
                      Order Number (Optional, e.g. #LSC1001)
                    </Label>
                    <Input
                      id="cntOrder"
                      value={form.orderNumber}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          orderNumber: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="#LSC1001"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cntSubject">Subject *</Label>
                  <Input
                    id="cntSubject"
                    required
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    placeholder="Dispatch update / Carbide insert grade recommendation"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cntMessage">Message *</Label>
                  <textarea
                    id="cntMessage"
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Share your order number, part SKU, or technical question..."
                    className="w-full rounded-md border border-[#E5E7EB] bg-white p-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
                  />
                </div>

                {feedback && (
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
                      <span>{feedback}</span>
                    </div>
                    {ticketId && (
                      <p className="mt-1 font-mono font-bold">
                        Ticket ID: {ticketId}
                      </p>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
