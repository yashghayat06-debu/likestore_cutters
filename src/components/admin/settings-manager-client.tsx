"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Image as ImageIcon,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Truck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import type { ShippingConfig } from "@/lib/gst";
import type { SiteContentConfig } from "@/lib/store-settings";

export interface AdminBannerRow {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageUrl: string;
  themeBg: string;
  displayOrder: number;
  isActive: boolean;
}

interface SettingsManagerClientProps {
  initialBanners: AdminBannerRow[];
  initialShipping: ShippingConfig;
  initialContent: SiteContentConfig;
  providerStatus: {
    razorpayConfigured: boolean;
    razorpayMode: "live" | "test" | "unconfigured";
    razorpayMaskedKey: string | null;
    razorpayWebhookConfigured: boolean;
    emailProvider: string;
    emailConfigured: boolean;
    storageProvider: string;
  };
}

export function SettingsManagerClient({
  initialBanners,
  initialShipping,
  initialContent,
  providerStatus,
}: SettingsManagerClientProps) {
  const router = useRouter();
  const [banners, setBanners] = useState(initialBanners);
  const [shipping, setShipping] = useState(initialShipping);
  const [content, setContent] = useState(initialContent);

  // Banner editor state
  const DEFAULT_BANNER_FORM = {
    badge: "CNC MILLING",
    title: "High-Precision Solid Carbide Cutters",
    subtitle: "55 & 60 HRC sub-micron carbide endmills with GST invoicing.",
    ctaLabel: "Shop Cutters",
    ctaHref: "/collections/carbide-cutters",
    secondaryLabel: "",
    secondaryHref: "",
    imageUrl: "/images/banners/hero-cnc-inserts.svg",
    themeBg: "#111827",
    displayOrder: "1",
    isActive: true,
  };
  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState(DEFAULT_BANNER_FORM);

  const [saving, setSaving] = useState(false);
  const [testingRzp, setTestingRzp] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleVerifyRazorpay = async () => {
    setTestingRzp(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings/verify-razorpay", {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? "Razorpay gateway verification failed.",
        });
      } else {
        setFeedback({
          ok: true,
          text: data.message ?? "Razorpay gateway verified.",
        });
      }
    } catch {
      setFeedback({
        ok: false,
        text: "Network error checking Razorpay gateway connectivity.",
      });
    } finally {
      setTestingRzp(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingConfig: shipping,
          siteContent: content,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? "Failed to update settings.",
        });
        return;
      }
      setFeedback({
        ok: true,
        text: "Shipping tiers & storefront content updated across checkout and invoices.",
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error saving settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...bannerForm,
        displayOrder: Number(bannerForm.displayOrder) || 0,
      };
      const res = await fetch(
        editBannerId
          ? `/api/admin/banners/${editBannerId}`
          : "/api/admin/banners",
        {
          method: editBannerId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as {
        banner?: AdminBannerRow;
        error?: string;
      };
      if (!res.ok || !data.banner) {
        setFeedback({ ok: false, text: data.error ?? "Failed to save banner." });
        return;
      }
      const savedBanner: AdminBannerRow = {
        ...data.banner,
        secondaryLabel: data.banner.secondaryLabel ?? "",
        secondaryHref: data.banner.secondaryHref ?? "",
      };
      setBanners((prev) =>
        editBannerId
          ? prev.map((b) => (b.id === editBannerId ? savedBanner : b))
          : [...prev, savedBanner]
      );
      setEditBannerId(null);
      setFeedback({ ok: true, text: `Saved banner "${savedBanner.title}".` });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error saving banner." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBanner = async (banner: AdminBannerRow) => {
    if (!window.confirm(`Delete homepage banner "${banner.title}"?`)) return;
    const res = await fetch(`/api/admin/banners/${banner.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setFeedback({ ok: false, text: "Unable to delete banner." });
      return;
    }
    setBanners((prev) => prev.filter((b) => b.id !== banner.id));
    setFeedback({ ok: true, text: `Removed banner "${banner.title}".` });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#111827] sm:text-2xl">
          <Settings className="h-5 w-5 text-[#D97706]" />
          Homepage Banners, Shipping Charges &amp; Storefront Content
        </h1>
        <p className="text-xs text-[#6B7280]">
          Control hero slides, tiered shipping rates, GST seller details, and
          inspect integration status
        </p>
      </div>

      {/* Live Infrastructure Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-xs space-y-2">
          <p className="font-bold text-[#111827] flex items-center justify-between">
            Razorpay Payments &amp; Owner Portal
            <Badge
              variant={
                providerStatus.razorpayConfigured ? "inStock" : "newArrival"
              }
            >
              {providerStatus.razorpayConfigured
                ? `${providerStatus.razorpayMode.toUpperCase()} API`
                : "RAZORPAY.ME LINK"}
            </Badge>
          </p>
          <p className="text-[11px] text-[#4B5563]">
            Direct owner portal:{" "}
            <a
              href={content.razorpayPaymentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-[#0F2942] underline break-all"
            >
              {content.razorpayPaymentLink}
            </a>
          </p>
          <p className="text-[11px] text-[#6B7280]">
            {providerStatus.razorpayConfigured
              ? `Instant API Key ${providerStatus.razorpayMaskedKey ?? "configured"} · Webhook: ${
                  providerStatus.razorpayWebhookConfigured ? "Set" : "Optional/Unset"
                }`
              : "Customers pay online via Razorpay.me portal; optionally set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET for modal auto-capture."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={testingRzp}
            onClick={() => void handleVerifyRazorpay()}
            className="h-7 px-2.5 text-[11px]"
          >
            {testingRzp ? "Checking..." : "Test Razorpay API Connection"}
          </Button>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-xs">
          <p className="font-bold text-[#111827] flex items-center justify-between">
            Transactional Email Service
            <Badge
              variant={providerStatus.emailConfigured ? "inStock" : "newArrival"}
            >
              {providerStatus.emailProvider.toUpperCase()}
            </Badge>
          </p>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            {providerStatus.emailConfigured
              ? "Live verification, reset & order confirmation emails."
              : "Configure RESEND_API_KEY or SMTP_* vars for live email delivery."}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-xs">
          <p className="font-bold text-[#111827] flex items-center justify-between">
            Media &amp; PDF Storage
            <Badge variant="outline">
              {providerStatus.storageProvider.toUpperCase()}
            </Badge>
          </p>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            Cloudinary cloud upload or validated local asset persistence.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            feedback.ok
              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
              : "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback.text}
        </div>
      )}

      <Tabs defaultValue="banners">
        <TabsList>
          <TabsTrigger value="banners" className="gap-1.5 text-xs">
            <ImageIcon className="h-3.5 w-3.5" />
            Homepage Banners ({banners.length})
          </TabsTrigger>
          <TabsTrigger value="shipping" className="gap-1.5 text-xs">
            <Truck className="h-3.5 w-3.5" />
            Shipping &amp; Storefront Content
          </TabsTrigger>
        </TabsList>

        <TabsContent value="banners" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5 h-fit">
              <CardHeader className="border-b border-[#E5E7EB]">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Plus className="h-4 w-4 text-[#D97706]" />
                  {editBannerId ? "Edit Hero Slide" : "Add Hero Slide"}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form
                  onSubmit={(e) => void handleSaveBanner(e)}
                  className="space-y-3 text-xs"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Badge Label</Label>
                      <Input
                        required
                        value={bannerForm.badge}
                        onChange={(e) =>
                          setBannerForm((s) => ({ ...s, badge: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Display Order</Label>
                      <Input
                        type="number"
                        min={0}
                        value={bannerForm.displayOrder}
                        onChange={(e) =>
                          setBannerForm((s) => ({
                            ...s,
                            displayOrder: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label>Headline Title *</Label>
                    <Input
                      required
                      value={bannerForm.title}
                      onChange={(e) =>
                        setBannerForm((s) => ({ ...s, title: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Subtitle *</Label>
                    <textarea
                      required
                      rows={2}
                      value={bannerForm.subtitle}
                      onChange={(e) =>
                        setBannerForm((s) => ({
                          ...s,
                          subtitle: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[#E5E7EB] p-2 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>CTA Button Text</Label>
                      <Input
                        required
                        value={bannerForm.ctaLabel}
                        onChange={(e) =>
                          setBannerForm((s) => ({
                            ...s,
                            ctaLabel: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>CTA Link Path</Label>
                      <Input
                        required
                        value={bannerForm.ctaHref}
                        onChange={(e) =>
                          setBannerForm((s) => ({
                            ...s,
                            ctaHref: e.target.value,
                          }))
                        }
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Banner Asset URL</Label>
                      <Input
                        required
                        value={bannerForm.imageUrl}
                        onChange={(e) =>
                          setBannerForm((s) => ({
                            ...s,
                            imageUrl: e.target.value,
                          }))
                        }
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Theme Color (Hex)</Label>
                      <Input
                        required
                        value={bannerForm.themeBg}
                        onChange={(e) =>
                          setBannerForm((s) => ({
                            ...s,
                            themeBg: e.target.value,
                          }))
                        }
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={bannerForm.isActive}
                      onChange={(e) =>
                        setBannerForm((s) => ({
                          ...s,
                          isActive: e.target.checked,
                        }))
                      }
                    />
                    Active on storefront homepage
                  </label>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={saving} className="flex-1">
                      {saving
                        ? "Saving..."
                        : editBannerId
                        ? "Update Slide"
                        : "Create Slide"}
                    </Button>
                    {editBannerId && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setEditBannerId(null);
                          setBannerForm(DEFAULT_BANNER_FORM);
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-3 lg:col-span-7">
              {banners.map((banner) => (
                <Card key={banner.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="space-y-1 max-w-md">
                      <div className="flex items-center gap-2">
                        <Badge variant="newArrival">{banner.badge}</Badge>
                        <Badge variant={banner.isActive ? "inStock" : "secondary"}>
                          {banner.isActive ? "Active" : "Hidden"}
                        </Badge>
                        <span className="font-mono text-[10px] text-[#6B7280]">
                          Order #{banner.displayOrder}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#111827]">
                        {banner.title}
                      </h3>
                      <p className="text-xs text-[#4B5563]">
                        {banner.subtitle}
                      </p>
                      <p className="font-mono text-[11px] text-[#6B7280]">
                        CTA: {banner.ctaLabel} → {banner.ctaHref}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm" className="h-7 px-2 text-xs"
                        variant="outline"
                        onClick={() => {
                          setEditBannerId(banner.id);
                          setBannerForm({
                            badge: banner.badge,
                            title: banner.title,
                            subtitle: banner.subtitle,
                            ctaLabel: banner.ctaLabel,
                            ctaHref: banner.ctaHref,
                            secondaryLabel: banner.secondaryLabel,
                            secondaryHref: banner.secondaryHref,
                            imageUrl: banner.imageUrl,
                            themeBg: banner.themeBg,
                            displayOrder: String(banner.displayOrder),
                            isActive: banner.isActive,
                          });
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleDeleteBanner(banner)}
                        className="h-7 px-2 text-xs text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="shipping" className="mt-4">
          <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="border-b border-[#E5E7EB]">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Truck className="h-4 w-4 text-[#D97706]" />
                    Deterministic Shipping Tiers (INR)
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 pt-4 text-xs sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Tier 1 Max Subtotal (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={shipping.tier1Max}
                      onChange={(e) =>
                        setShipping((s) => ({
                          ...s,
                          tier1Max: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Tier 1 Shipping Fee (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={shipping.baseFeeUnder500}
                      onChange={(e) =>
                        setShipping((s) => ({
                          ...s,
                          baseFeeUnder500: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Tier 2 Mid-Range Fee (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={shipping.midTierFee}
                      onChange={(e) =>
                        setShipping((s) => ({
                          ...s,
                          midTierFee: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Free Shipping Threshold (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={shipping.freeThreshold}
                      onChange={(e) =>
                        setShipping((s) => ({
                          ...s,
                          freeThreshold: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Standard Tier Label</Label>
                    <Input
                      value={shipping.standardLabel}
                      onChange={(e) =>
                        setShipping((s) => ({
                          ...s,
                          standardLabel: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Free Tier Label</Label>
                    <Input
                      value={shipping.freeLabel}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, freeLabel: e.target.value }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b border-[#E5E7EB]">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="h-4 w-4 text-[#D97706]" />
                    Storefront Identity, Invoice GSTIN &amp; Announcement Bar
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 pt-4 text-xs sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Brand Name</Label>
                    <Input
                      value={content.brandName}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, brandName: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Seller Legal Name (GST Invoice)</Label>
                    <Input
                      value={content.legalCompanyName}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          legalCompanyName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Seller GSTIN (15-char)</Label>
                    <Input
                      maxLength={15}
                      value={content.sellerGstin}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          sellerGstin: e.target.value.toUpperCase(),
                        }))
                      }
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Dispatch State</Label>
                    <Input
                      value={content.warehouseState}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          warehouseState: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Warehouse / Office Address</Label>
                    <Input
                      value={content.address}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, address: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Support Email</Label>
                    <Input
                      type="email"
                      value={content.email}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, email: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Helpline Phone</Label>
                    <Input
                      value={content.phone}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, phone: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Announcement Bar Copy</Label>
                    <Input
                      value={content.announcementText}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          announcementText: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Announcement Promo Code</Label>
                    <Input
                      value={content.announcementCode}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          announcementCode: e.target.value.toUpperCase(),
                        }))
                      }
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Operating Hours</Label>
                    <Input
                      value={content.operatingHours}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          operatingHours: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Owner Razorpay.me Payment Portal Link</Label>
                    <Input
                      type="url"
                      value={content.razorpayPaymentLink}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          razorpayPaymentLink: e.target.value,
                        }))
                      }
                      placeholder="https://razorpay.me/@LIKEDESIGNCUTTERS"
                      className="font-mono"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving Settings..." : "Save Shipping & Content Settings"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
