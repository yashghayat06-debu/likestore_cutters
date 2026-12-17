"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  ImagePlus,
  Trash2,
  Play,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";
import { slugifyText } from "@/lib/csv";
import type { ExtractedProductDraft } from "@/lib/product-extractor";

export interface ImporterBrandOption {
  id: string;
  name: string;
  slug: string;
}

export interface ImporterCategoryOption {
  id: string;
  name: string;
  slug: string;
  parent: { name: string } | null;
}

interface QueuedProductDraft extends ExtractedProductDraft {
  localId: string;
}

interface MediaImportReport {
  summary: {
    total: number;
    created: number;
    updated: number;
    failed: number;
  };
  results: Array<{
    index: number;
    sku: string;
    slug: string;
    status: "CREATED" | "UPDATED" | "FAILED";
    message: string;
  }>;
}

interface MediaImporterClientProps {
  brands: ImporterBrandOption[];
  categories: ImporterCategoryOption[];
}

const SOURCE_LABELS: Record<ExtractedProductDraft["sourceType"], string> = {
  "pdf-table": "PDF Table Row",
  "pdf-text": "PDF Extracted",
  "pdf-scanned": "Scanned PDF",
  "image-filename": "Image Upload",
  "ai-vision": "AI Vision",
};

export function MediaImporterClient({
  brands,
  categories,
}: MediaImporterClientProps) {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<QueuedProductDraft[]>([]);
  const [report, setReport] = useState<MediaImportReport | null>(null);

  const handleExtractFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setExtracting(true);
    setApiError(null);
    setReport(null);

    try {
      const formData = new FormData();
      Array.from(fileList).forEach((f) => formData.append("files", f));

      const res = await fetch("/api/admin/extract-product", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        drafts?: ExtractedProductDraft[];
        summary?: { notes: string[] };
        error?: string;
      };

      if (!res.ok || !data.drafts) {
        setApiError(data.error ?? "Failed to upload and extract product files");
        return;
      }

      const stamped: QueuedProductDraft[] = data.drafts.map((d, idx) => ({
        ...d,
        localId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      }));
      setDrafts((prev) => [...prev, ...stamped]);
      setNotes(data.summary?.notes ?? []);
    } catch {
      setApiError("Network error uploading PDF/image files.");
    } finally {
      setExtracting(false);
    }
  };

  const updateDraft = (
    localId: string,
    patch: Partial<QueuedProductDraft>
  ) => {
    setDrafts((prev) =>
      prev.map((row) => (row.localId === localId ? { ...row, ...patch } : row))
    );
  };

  const handleAttachFileToRow = async (
    localId: string,
    file: File | undefined
  ) => {
    if (!file) return;
    setBusyRowId(localId);
    setApiError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        kind?: "image" | "pdf";
        fileName?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setApiError(data.error ?? "Failed to upload attachment");
        return;
      }

      setDrafts((prev) =>
        prev.map((row) => {
          if (row.localId !== localId) return row;
          if (data.kind === "pdf") {
            return {
              ...row,
              documents: [
                ...row.documents,
                { name: data.fileName ?? file.name, url: data.url! },
              ],
            };
          }
          return {
            ...row,
            images: [...row.images, data.url!],
          };
        })
      );
    } catch {
      setApiError("Network error uploading attachment.");
    } finally {
      setBusyRowId(null);
    }
  };

  const handleImportAll = async () => {
    if (drafts.length === 0) return;
    setImporting(true);
    setApiError(null);
    setReport(null);

    try {
      const payload = {
        items: drafts.map((d) => ({
          title: d.title,
          slug: slugifyText(d.slug || d.title),
          skuPrefix: d.skuPrefix,
          sku: d.sku,
          optionName: d.optionName,
          optionValue: d.optionValue,
          price: Number(d.price),
          mrp: Number(d.mrp),
          stockQty: Number(d.stockQty),
          hsnCode: d.hsnCode,
          gstRate: Number(d.gstRate),
          brandId: d.brandId,
          categoryId: d.categoryId,
          vendorTag: d.vendorTag,
          description: d.description,
          specs: d.specs,
          images: d.images,
          documents: d.documents,
          isNewArrival: true,
          isFeatured: false,
        })),
      };

      const res = await fetch("/api/admin/import/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as MediaImportReport & { error?: string };

      if (!res.ok) {
        setApiError(data.error ?? "Batch product import failed");
        return;
      }

      setReport(data);
      if (data.summary.failed === 0) {
        setDrafts([]);
      }
      router.refresh();
    } catch {
      setApiError("Network error while creating products.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Drag & Drop PDF / JPG / Image Zone */}
      <Card>
        <CardContent className="p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void handleExtractFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragging
                ? "border-[#111827] bg-[#111827]/5"
                : "border-[#D1D5DB] bg-[#F9FAFB]"
            }`}
          >
            {extracting ? (
              <Loader2 className="h-10 w-10 animate-spin text-[#111827]" />
            ) : (
              <UploadCloud className="h-10 w-10 text-[#111827]" />
            )}
            <h2 className="mt-3 text-sm font-bold text-[#111827]">
              Upload Products in PDF, JPG, PNG, WebP, or SVG
            </h2>
            <p className="mt-1 max-w-xl text-xs text-[#6B7280]">
              Drop one or more product images (JPG/PNG/WebP/SVG) or PDF catalogs/datasheets.
              PDFs extract text, tables, specs, embedded images, and attach as Technical Datasheets.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <label className="inline-flex h-9 items-center gap-2 rounded-md bg-[#111827] px-4 text-xs font-semibold text-white hover:bg-[#16324F] cursor-pointer">
                {extracting ? "Uploading & Extracting..." : "Select PDF / Image Files"}
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.svg,application/pdf,image/*"
                  className="hidden"
                  disabled={extracting}
                  onChange={(e) => {
                    void handleExtractFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>

              {drafts.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDrafts([]);
                    setNotes([]);
                    setReport(null);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Queue ({drafts.length})
                </Button>
              )}
            </div>
          </div>

          {notes.length > 0 && (
            <div className="mt-4 space-y-1 rounded-md border border-[#111827]/20 bg-[#EFF6FF] p-3 text-xs text-[#111827]">
              {notes.map((n, i) => (
                <p key={i} className="font-medium">
                  • {n}
                </p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {apiError && (
        <div className="flex items-center gap-2 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] p-4 text-xs font-medium text-[#991B1B]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {report && (
        <Card className="border-[#10B981]/40 bg-[#ECFDF5]/60">
          <CardHeader className="border-b border-[#10B981]/20 py-3">
            <CardTitle className="flex items-center justify-between text-sm text-[#065F46]">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Product Upload Summary ({report.summary.created} created,{" "}
                {report.summary.updated} updated, {report.summary.failed} failed)
              </span>
              <Link href="/admin/products" className="text-xs font-bold underline">
                Manage Products →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-1.5 text-xs">
              {report.results.map((r) => (
                <div
                  key={`${r.index}-${r.sku}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#E5E7EB] bg-white px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        r.status === "CREATED"
                          ? "inStock"
                          : r.status === "UPDATED"
                            ? "default"
                            : "soldOut"
                      }
                    >
                      {r.status}
                    </Badge>
                    <span className="font-mono font-bold text-[#111827]">
                      {r.sku}
                    </span>
                    <span className="text-[#374151]">{r.message}</span>
                  </div>
                  {r.slug && (
                    <Link
                      href={`/products/${r.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#111827] hover:underline"
                    >
                      View Product <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Editable Draft Queue */}
      {drafts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] py-3.5">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold">
                Review &amp; Edit Extracted Products ({drafts.length})
              </CardTitle>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={importing}
              onClick={() => void handleImportAll()}
            >
              <Play className="h-3.5 w-3.5" />
              {importing
                ? "Importing Products..."
                : `Import ${drafts.length} Product(s) to Store`}
            </Button>
          </CardHeader>

          <CardContent className="divide-y divide-[#E5E7EB] p-0">
            {drafts.map((draft, idx) => {
              const thumb = draft.images[0] ?? DEFAULT_PRODUCT_IMAGE;
              const isRowBusy = busyRowId === draft.localId;

              return (
                <div key={draft.localId} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-14 shrink-0 rounded border border-[#E5E7EB] bg-white p-1">
                        <Image
                          src={thumb}
                          alt={draft.title}
                          width={56}
                          height={56}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#6B7280]">
                            #{idx + 1}
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            {SOURCE_LABELS[draft.sourceType]}
                          </Badge>
                          <span className="text-[11px] text-[#6B7280]">
                            from {draft.sourceFileName}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-1 text-[11px] font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer">
                            <ImagePlus className="h-3 w-3" />
                            {isRowBusy ? "Uploading..." : "+ Image"}
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,.svg,image/*"
                              className="hidden"
                              disabled={isRowBusy}
                              onChange={(e) => {
                                void handleAttachFileToRow(
                                  draft.localId,
                                  e.target.files?.[0]
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <label className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-1 text-[11px] font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer">
                            <FileText className="h-3 w-3 text-[#DC2626]" />
                            {isRowBusy ? "Uploading..." : "+ PDF Datasheet"}
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              className="hidden"
                              disabled={isRowBusy}
                              onChange={(e) => {
                                void handleAttachFileToRow(
                                  draft.localId,
                                  e.target.files?.[0]
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {draft.documents.map((doc, dIdx) => (
                            <span
                              key={`${doc.url}-${dIdx}`}
                              className="inline-flex items-center gap-1 rounded bg-[#FEE2E2]/60 px-2 py-0.5 text-[10px] font-semibold text-[#991B1B]"
                            >
                              <FileText className="h-3 w-3" />
                              {doc.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setDrafts((prev) =>
                          prev.filter((row) => row.localId !== draft.localId)
                        )
                      }
                      className="text-xs text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                      <Label className="text-[11px]">Product Title *</Label>
                      <Input
                        value={draft.title}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            title: e.target.value,
                            slug: slugifyText(e.target.value),
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">SKU *</Label>
                      <Input
                        value={draft.sku}
                        onChange={(e) => {
                          const nextSku = e.target.value.toUpperCase();
                          updateDraft(draft.localId, {
                            sku: nextSku,
                            skuPrefix:
                              nextSku.split("-").slice(0, 2).join("-") ||
                              nextSku,
                          });
                        }}
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">Brand *</Label>
                      <Select
                        value={draft.brandId}
                        onValueChange={(val) => {
                          const found = brands.find((b) => b.id === val);
                          updateDraft(draft.localId, {
                            brandId: val,
                            vendorTag: found
                              ? `${found.name} | Likedesign Cutters`
                              : draft.vendorTag,
                          });
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {brands.map((b) => (
                            <SelectItem key={b.id} value={b.id} className="text-xs">
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">Category *</Label>
                      <Select
                        value={draft.categoryId}
                        onValueChange={(val) =>
                          updateDraft(draft.localId, { categoryId: val })
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem
                              key={cat.id}
                              value={cat.id}
                              className="text-xs"
                            >
                              {cat.parent
                                ? `${cat.parent.name} → ${cat.name}`
                                : cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">Price (₹) *</Label>
                      <Input
                        type="number"
                        min={1}
                        step="0.01"
                        value={String(draft.price)}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            price: Number.parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">MRP (₹) *</Label>
                      <Input
                        type="number"
                        min={1}
                        step="0.01"
                        value={String(draft.mrp)}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            mrp: Number.parseFloat(e.target.value) || 0,
                          })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">Stock Qty *</Label>
                      <Input
                        type="number"
                        min={0}
                        value={String(draft.stockQty)}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            stockQty: Number.parseInt(e.target.value, 10) || 0,
                          })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">HSN Code *</Label>
                      <Input
                        value={draft.hsnCode}
                        onChange={(e) =>
                          updateDraft(draft.localId, { hsnCode: e.target.value })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">GST % *</Label>
                      <Input
                        type="number"
                        min={0}
                        max={28}
                        value={String(draft.gstRate)}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            gstRate: Number.parseFloat(e.target.value) || 18,
                          })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px]">Variant Option *</Label>
                      <Input
                        value={draft.optionValue}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            optionValue: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2 lg:col-span-6">
                      <Label className="text-[11px]">Description *</Label>
                      <Input
                        value={draft.description}
                        onChange={(e) =>
                          updateDraft(draft.localId, {
                            description: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
