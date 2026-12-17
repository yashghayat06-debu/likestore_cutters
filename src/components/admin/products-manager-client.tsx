"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  ExternalLink,
  Upload,
  Trash2,
  Ban,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_PRODUCT_IMAGE, formatINR, safeJsonParse } from "@/lib/format";
import { slugifyText } from "@/lib/csv";
import type { ProductDocument } from "@/types/catalog";
import type { ExtractedProductDraft } from "@/lib/product-extractor";

export interface AdminVariantItem {
  id: string;
  productId: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: number;
  mrp: number;
  stockQty: number;
}

export interface AdminProductItem {
  id: string;
  title: string;
  slug: string;
  skuPrefix: string;
  description: string;
  vendorTag: string;
  hsnCode: string;
  gstRate: number;
  brandId: string;
  categoryId: string;
  specsJson: string;
  imagesJson: string;
  documentsJson: string;
  isNewArrival: boolean;
  isFeatured: boolean;
  brand: { id: string; name: string; slug: string };
  category: {
    id: string;
    name: string;
    slug: string;
    parent: { name: string } | null;
  };
  variants: AdminVariantItem[];
}

export interface AdminBrandOption {
  id: string;
  name: string;
  slug: string;
}

export interface AdminCategoryOption {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  parent: { name: string } | null;
}

interface ProductsManagerClientProps {
  initialProducts: AdminProductItem[];
  brands: AdminBrandOption[];
  categories: AdminCategoryOption[];
}

interface VariantDraft {
  id?: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: string;
  mrp: string;
  stockQty: string;
}

interface SpecDraft {
  key: string;
  value: string;
}

const PRESET_CATEGORY_IMAGES = [
  { label: "Carbide Insert Icon", url: "/images/categories/carbide-insert.svg" },
  { label: "Machine Tools & Accessories Icon", url: "/images/categories/machine-tools-accessories.svg" },
  { label: "Carbide Cutters Icon", url: "/images/categories/carbide-cutters.svg" },
  { label: "Inserted Cutters Icon", url: "/images/categories/inserted-cutters.svg" },
  { label: "Drills Icon", url: "/images/categories/drills.svg" },
  { label: "Measuring Instruments Icon", url: "/images/categories/measuring-instruments.svg" },
  { label: "Turning Icon", url: "/images/categories/turning.svg" },
  { label: "HSS Tools Icon", url: "/images/categories/hss-tools.svg" },
  { label: "Hand Tools Icon", url: "/images/categories/hand-tools.svg" },
  { label: "Router Tools Icon", url: "/images/categories/router-tools.svg" },
  { label: "Oils & Cleaners Icon", url: "/images/categories/oils-cleaners.svg" },
];

export function ProductsManagerClient({
  initialProducts,
  brands,
  categories,
}: ProductsManagerClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "IN_STOCK" | "LOW_STOCK" | "SOLD_OUT"
  >("ALL");
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    null
  );
  const [inlineDrafts, setInlineDrafts] = useState<
    Record<string, { price: string; stockQty: string }>
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal Create / Edit State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [skuPrefix, setSkuPrefix] = useState("");
  const [vendorTag, setVendorTag] = useState("");
  const [hsnCode, setHsnCode] = useState("82090010");
  const [gstRate, setGstRate] = useState("18");
  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [documents, setDocuments] = useState<ProductDocument[]>([]);
  const [newPdfName, setNewPdfName] = useState("");
  const [newPdfUrl, setNewPdfUrl] = useState("");
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [extractingFiles, setExtractingFiles] = useState(false);
  const [extractionFeedback, setExtractionFeedback] = useState<string | null>(
    null
  );
  const [specs, setSpecs] = useState<SpecDraft[]>([
    { key: "Coating", value: "TiAlN PVD" },
    { key: "Application", value: "CNC Turning / Milling" },
  ]);
  const [variants, setVariants] = useState<VariantDraft[]>([
    {
      sku: "",
      optionName: "Size / Grade",
      optionValue: "Standard",
      price: "1250",
      mrp: "1600",
      stockQty: "20",
    },
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const totalStock = product.variants.reduce(
        (sum, v) => sum + v.stockQty,
        0
      );
      const hasLowStock = product.variants.some(
        (v) => v.stockQty > 0 && v.stockQty < 5
      );
      const isSoldOut = totalStock === 0;

      if (statusFilter === "SOLD_OUT" && !isSoldOut) return false;
      if (statusFilter === "LOW_STOCK" && !(hasLowStock || isSoldOut)) {
        return false;
      }
      if (statusFilter === "IN_STOCK" && isSoldOut) return false;

      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.skuPrefix.toLowerCase().includes(q) ||
        product.brand.name.toLowerCase().includes(q) ||
        product.category.name.toLowerCase().includes(q) ||
        product.hsnCode.toLowerCase().includes(q) ||
        product.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) ||
            v.optionValue.toLowerCase().includes(q)
        )
      );
    });
  }, [products, query, statusFilter]);

  const openCreateModal = () => {
    const defaultBrand = brands[0];
    setEditingProductId(null);
    setSlugTouched(false);
    setTitle("");
    setSlug("");
    setSkuPrefix("");
    setVendorTag(defaultBrand ? `${defaultBrand.name} | Likedesign Cutters` : "Likedesign Cutters");
    setHsnCode("82090010");
    setGstRate("18");
    setBrandId(defaultBrand?.id ?? "");
    setCategoryId(categories[0]?.id ?? "");
    setDescription(
      "Precision CNC tooling manufactured to tight dimensional tolerances for industrial turning and milling."
    );
    setIsNewArrival(true);
    setIsFeatured(false);
    setImages([]);
    setNewImageUrl("");
    setDocuments([]);
    setNewPdfName("");
    setNewPdfUrl("");
    setExtractionFeedback(null);
    setSpecs([
      { key: "Material", value: "Sub-micron Tungsten Carbide" },
      { key: "Coating", value: "TiAlN" },
    ]);
    setVariants([
      {
        sku: "",
        optionName: "Size / Grade",
        optionValue: "Standard",
        price: "950",
        mrp: "1200",
        stockQty: "25",
      },
    ]);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditModal = (product: AdminProductItem) => {
    const parsedSpecs = safeJsonParse<Record<string, string>>(
      product.specsJson,
      {}
    );
    const parsedImages = safeJsonParse<string[]>(product.imagesJson, []);
    const parsedDocs = safeJsonParse<ProductDocument[]>(
      product.documentsJson,
      []
    );

    setEditingProductId(product.id);
    setSlugTouched(true);
    setTitle(product.title);
    setSlug(product.slug);
    setSkuPrefix(product.skuPrefix);
    setVendorTag(product.vendorTag);
    setHsnCode(product.hsnCode);
    setGstRate(String(product.gstRate));
    setBrandId(product.brandId);
    setCategoryId(product.categoryId);
    setDescription(product.description);
    setIsNewArrival(product.isNewArrival);
    setIsFeatured(product.isFeatured);
    setImages(parsedImages);
    setNewImageUrl("");
    setDocuments(parsedDocs);
    setNewPdfName("");
    setNewPdfUrl("");
    setExtractionFeedback(null);
    const specEntries = Object.entries(parsedSpecs).map(([key, value]) => ({
      key,
      value,
    }));
    setSpecs(
      specEntries.length > 0
        ? specEntries
        : [{ key: "HSN Code", value: product.hsnCode }]
    );
    setVariants(
      product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        optionName: v.optionName,
        optionValue: v.optionValue,
        price: String(v.price),
        mrp: String(v.mrp),
        stockQty: String(v.stockQty),
      }))
    );
    setFormError(null);
    setDialogOpen(true);
  };

  const handleUploadImageFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        kind?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setFormError(data.error ?? "Failed to upload image");
      } else if (data.kind === "pdf") {
        setDocuments((prev) => [
          ...prev,
          { name: file.name, url: data.url! },
        ]);
      } else {
        setImages((prev) => [...prev, data.url!]);
      }
    } catch {
      setFormError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleUploadPdfFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingPdf(true);
    setFormError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        kind?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setFormError(data.error ?? "Failed to upload PDF datasheet");
      } else if (data.kind !== "pdf") {
        setFormError("Please select a valid .pdf file for datasheets.");
      } else {
        setDocuments((prev) => [
          ...prev,
          { name: data.fileName ?? file.name, url: data.url! },
        ]);
      }
    } catch {
      setFormError("Network error while uploading PDF.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSmartExtractFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setExtractingFiles(true);
    setFormError(null);
    setExtractionFeedback(null);

    try {
      const formData = new FormData();
      Array.from(fileList).forEach((f) => formData.append("files", f));
      const res = await fetch("/api/admin/extract-product", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        uploadedFiles?: Array<{
          kind: "image" | "pdf";
          url: string;
          fileName: string;
        }>;
        drafts?: ExtractedProductDraft[];
        summary?: { notes: string[] };
        error?: string;
      };

      if (!res.ok || !data.uploadedFiles) {
        setFormError(data.error ?? "Failed to upload and extract files");
        return;
      }

      const newImgs = data.uploadedFiles
        .filter((f) => f.kind === "image")
        .map((f) => f.url);
      const newPdfs = data.uploadedFiles
        .filter((f) => f.kind === "pdf")
        .map((f) => ({ name: f.fileName, url: f.url }));

      if (newImgs.length > 0) {
        setImages((prev) =>
          Array.from(new Set([...prev, ...newImgs]))
        );
      }
      if (newPdfs.length > 0) {
        setDocuments((prev) => {
          const existing = new Set(prev.map((d) => d.url));
          return [
            ...prev,
            ...newPdfs.filter((d) => !existing.has(d.url)),
          ];
        });
      }

      const primaryDraft = data.drafts?.[0];
      if (primaryDraft && !editingProductId) {
        if (!title.trim()) setTitle(primaryDraft.title);
        if (!slug.trim()) setSlug(primaryDraft.slug);
        if (!skuPrefix.trim()) setSkuPrefix(primaryDraft.skuPrefix);
        if (primaryDraft.brandId) setBrandId(primaryDraft.brandId);
        if (primaryDraft.categoryId) setCategoryId(primaryDraft.categoryId);
        setVendorTag(primaryDraft.vendorTag);
        setHsnCode(primaryDraft.hsnCode);
        setGstRate(String(primaryDraft.gstRate));
        setDescription(primaryDraft.description);
        const specRows = Object.entries(primaryDraft.specs).map(
          ([key, value]) => ({ key, value })
        );
        if (specRows.length > 0) {
          setSpecs(specRows);
        }
        setVariants((prev) => {
          const first = prev[0];
          if (!first || !first.sku.trim()) {
            return [
              {
                sku: primaryDraft.sku,
                optionName: primaryDraft.optionName,
                optionValue: primaryDraft.optionValue,
                price: String(primaryDraft.price),
                mrp: String(primaryDraft.mrp),
                stockQty: String(primaryDraft.stockQty),
              },
              ...prev.slice(1),
            ];
          }
          return prev;
        });
      }

      setExtractionFeedback(
        data.summary?.notes.join(" ") ||
          `Attached ${newImgs.length} image(s) and ${newPdfs.length} PDF(s).`
      );
    } catch {
      setFormError("Network error while extracting product files.");
    } finally {
      setExtractingFiles(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavingForm(true);

    const specMap: Record<string, string> = {};
    for (const row of specs) {
      if (row.key.trim() && row.value.trim()) {
        specMap[row.key.trim()] = row.value.trim();
      }
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      skuPrefix: skuPrefix.trim().toUpperCase(),
      description: description.trim(),
      vendorTag: vendorTag.trim(),
      hsnCode: hsnCode.trim(),
      gstRate: Number.parseFloat(gstRate),
      brandId,
      categoryId,
      specs: specMap,
      images: images.filter((img) => img.trim().length > 0),
      documents: documents
        .map((doc) => ({ name: doc.name.trim(), url: doc.url.trim() }))
        .filter((doc) => doc.name.length > 0 && doc.url.length > 0),
      isNewArrival,
      isFeatured,
      variants: variants.map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        sku: v.sku.trim().toUpperCase(),
        optionName: v.optionName.trim(),
        optionValue: v.optionValue.trim(),
        price: Number.parseFloat(v.price),
        mrp: Number.parseFloat(v.mrp),
        stockQty: Number.parseInt(v.stockQty, 10),
      })),
    };

    try {
      const endpoint = editingProductId
        ? `/api/admin/products/${editingProductId}`
        : "/api/admin/products";
      const method = editingProductId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        product?: AdminProductItem;
        error?: string;
      };

      if (!res.ok || !data.product) {
        setFormError(data.error ?? "Failed to save product");
        return;
      }

      if (editingProductId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === data.product!.id ? data.product! : p))
        );
        setToast({
          type: "success",
          text: `Saved changes to "${data.product.title}".`,
        });
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        setToast({
          type: "success",
          text: `Created product "${data.product.title}" with ${data.product.variants.length} variant(s).`,
        });
      }

      setDialogOpen(false);
      router.refresh();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSavingForm(false);
    }
  };

  const handleInlineVariantSave = async (
    productId: string,
    variant: AdminVariantItem
  ) => {
    const draft = inlineDrafts[variant.id];
    const nextPrice = Number.parseFloat(draft?.price ?? String(variant.price));
    const nextStock = Number.parseInt(
      draft?.stockQty ?? String(variant.stockQty),
      10
    );

    if (!Number.isFinite(nextPrice) || nextPrice <= 0 || nextStock < 0) {
      setToast({
        type: "error",
        text: `Invalid price or stock for ${variant.sku}.`,
      });
      return;
    }

    setBusyId(variant.id);
    setToast(null);
    try {
      const nextMrp = Math.max(variant.mrp, nextPrice);
      const res = await fetch(`/api/admin/variants/${variant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: nextPrice,
          mrp: nextMrp,
          stockQty: nextStock,
        }),
      });
      const data = (await res.json()) as {
        variant?: AdminVariantItem;
        error?: string;
      };

      if (!res.ok || !data.variant) {
        setToast({
          type: "error",
          text: data.error ?? `Failed updating ${variant.sku}`,
        });
        return;
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id !== productId
            ? p
            : {
                ...p,
                variants: p.variants.map((v) =>
                  v.id === variant.id ? data.variant! : v
                ),
              }
        )
      );
      setToast({
        type: "success",
        text: `Updated ${variant.sku}: ${formatINR(data.variant.price)} · ${data.variant.stockQty} in stock.`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSoldOut = async (product: AdminProductItem) => {
    setBusyId(product.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_sold_out" }),
      });
      const data = (await res.json()) as {
        product?: AdminProductItem;
        error?: string;
      };
      if (!res.ok || !data.product) {
        setToast({
          type: "error",
          text: data.error ?? "Failed to toggle stock status",
        });
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product! : p))
      );
      const newTotal = data.product.variants.reduce(
        (sum, v) => sum + v.stockQty,
        0
      );
      setToast({
        type: "success",
        text:
          newTotal === 0
            ? `"${data.product.title}" marked Sold Out across all variants.`
            : `"${data.product.title}" restocked (10 pcs per variant).`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (product: AdminProductItem) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        `Delete "${product.title}" from the catalog? Existing order snapshots will be preserved.`
      )
    ) {
      return;
    }

    setBusyId(product.id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setToast({
          type: "error",
          text: data.error ?? `Failed to delete "${product.title}"`,
        });
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setToast({
        type: "success",
        text: `Deleted "${product.title}" from catalog.`,
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
            Products &amp; Variants Manager
          </h1>
          <p className="text-xs text-[#6B7280]">
            Manage SKUs, technical specifications, HSN/GST metadata, pricing, and live inventory
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/import">Import (PDF / Image / CSV)</Link>
          </Button>
          <Button type="button" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add / Upload Product
          </Button>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-md border px-3.5 py-2.5 text-xs font-medium ${
            toast.type === "success"
              ? "border-[#10B981]/40 bg-[#ECFDF5] text-[#065F46]"
              : "border-[#EF4444]/40 bg-[#FEE2E2] text-[#991B1B]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Search & Status Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, SKU, brand, category, or HSN code..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: `All (${products.length})` },
                { id: "IN_STOCK", label: "In Stock" },
                { id: "LOW_STOCK", label: "Low Stock (<5)" },
                { id: "SOLD_OUT", label: "Sold Out" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === pill.id
                    ? "border-[#111827] bg-[#111827] text-white"
                    : "border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F9FAFB]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Searchable Catalog Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Variants &amp; Inline Edit</th>
                  <th className="px-4 py-3 text-center">Total Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredProducts.map((product) => {
                  const imgs = safeJsonParse<string[]>(product.imagesJson, []);
                  const docs = safeJsonParse<ProductDocument[]>(
                    product.documentsJson,
                    []
                  );
                  const thumb = imgs[0] ?? DEFAULT_PRODUCT_IMAGE;
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stockQty,
                    0
                  );
                  const isSoldOut = totalStock === 0;
                  const hasLow = product.variants.some(
                    (v) => v.stockQty > 0 && v.stockQty < 5
                  );
                  const primaryVariant = product.variants[0];
                  const isExpanded = expandedProductId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className="align-top hover:bg-[#F9FAFB]/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-3">
                          <div className="h-12 w-12 shrink-0 rounded border border-[#E5E7EB] bg-white p-1">
                            <Image
                              src={thumb}
                              alt={product.title}
                              width={48}
                              height={48}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <div className="font-bold text-[#111827] leading-snug">
                              {product.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                              <span className="font-mono font-semibold text-[#111827]">
                                {product.skuPrefix}
                              </span>
                              <span>·</span>
                              <span>HSN {product.hsnCode}</span>
                              <span>·</span>
                              <span>GST {product.gstRate}%</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap font-medium text-[#374151]">
                        {product.brand.name}
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-medium text-[#111827]">
                          {product.category.name}
                        </div>
                        {product.category.parent && (
                          <div className="text-[11px] text-[#6B7280]">
                            {product.category.parent.name}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">
                              {product.variants.length} variant
                              {product.variants.length > 1 ? "s" : ""}
                            </Badge>
                            {product.variants.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProductId(
                                    isExpanded ? null : product.id
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] hover:underline cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    Hide variants <ChevronUp className="h-3 w-3" />
                                  </>
                                ) : (
                                  <>
                                    Edit all SKUs <ChevronDown className="h-3 w-3" />
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {(isExpanded
                            ? product.variants
                            : primaryVariant
                              ? [primaryVariant]
                              : []
                          ).map((v) => {
                            const draft = inlineDrafts[v.id];
                            return (
                              <div
                                key={v.id}
                                className="flex flex-wrap items-center gap-1.5 rounded border border-[#E5E7EB] bg-white p-1.5"
                              >
                                <span className="min-w-[115px] font-mono text-[11px] font-bold text-[#111827]">
                                  {v.sku}
                                </span>
                                <Input
                                  type="number"
                                  min={1}
                                  step="0.01"
                                  aria-label={`Price for ${v.sku}`}
                                  value={draft?.price ?? String(v.price)}
                                  onChange={(e) =>
                                    setInlineDrafts((prev) => ({
                                      ...prev,
                                      [v.id]: {
                                        price: e.target.value,
                                        stockQty:
                                          prev[v.id]?.stockQty ??
                                          String(v.stockQty),
                                      },
                                    }))
                                  }
                                  className="h-7 w-20 px-1.5 font-mono text-[11px]"
                                />
                                <Input
                                  type="number"
                                  min={0}
                                  aria-label={`Stock for ${v.sku}`}
                                  value={draft?.stockQty ?? String(v.stockQty)}
                                  onChange={(e) =>
                                    setInlineDrafts((prev) => ({
                                      ...prev,
                                      [v.id]: {
                                        price:
                                          prev[v.id]?.price ?? String(v.price),
                                        stockQty: e.target.value,
                                      },
                                    }))
                                  }
                                  className="h-7 w-14 px-1.5 text-center font-mono text-[11px]"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={busyId === v.id}
                                  onClick={() =>
                                    void handleInlineVariantSave(product.id, v)
                                  }
                                  className="h-7 px-2 text-[11px]"
                                >
                                  Save
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center font-mono font-bold text-[#111827]">
                        {totalStock}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          {isSoldOut ? (
                            <Badge variant="soldOut">Sold out</Badge>
                          ) : hasLow ? (
                            <Badge variant="newArrival">Low stock</Badge>
                          ) : (
                            <Badge variant="inStock">In Stock</Badge>
                          )}
                          {product.isNewArrival && (
                            <Badge variant="newArrival">New arrival</Badge>
                          )}
                          {docs.length > 0 && (
                            <Badge variant="outline" className="gap-1 text-[10px]">
                              <FileText className="h-2.5 w-2.5 text-[#111827]" />
                              {docs.length} PDF
                            </Badge>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-col items-end gap-1.5">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(product)}
                              className="h-7 px-2.5 text-[11px]"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={isSoldOut ? "default" : "outline"}
                              disabled={busyId === product.id}
                              onClick={() => void handleToggleSoldOut(product)}
                              className="h-7 px-2.5 text-[11px]"
                            >
                              {isSoldOut ? (
                                <>
                                  <RotateCcw className="h-3 w-3" />
                                  Restock
                                </>
                              ) : (
                                <>
                                  <Ban className="h-3 w-3 text-[#DC2626]" />
                                  Mark Sold Out
                                </>
                              )}
                            </Button>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/products/${product.slug}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] hover:underline"
                            >
                              View Storefront <ExternalLink className="h-3 w-3" />
                            </Link>
                            <button
                              type="button"
                              disabled={busyId === product.id}
                              onClick={() => void handleDeleteProduct(product)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-xs text-[#6B7280]"
                    >
                      {products.length === 0
                        ? "No products in catalog yet. Click 'Add Product' or 'Bulk CSV Import' to add products."
                        : "No products matched your current filter."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Product Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProductId
                ? "Edit CNC Tool Product & Variants"
                : "Create New CNC Tool Product"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={(e) => void handleSaveProduct(e)}
            className="space-y-5 p-5"
          >
            {formError && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {formError}
              </div>
            )}

            {/* Quick Smart Upload: PDF, JPG, PNG, WebP, SVG */}
            <div className="rounded-md border border-dashed border-[#111827]/35 bg-[#EFF6FF]/60 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#111827]" />
                  <div>
                    <p className="text-xs font-bold text-[#111827]">
                      Quick Upload &amp; Auto-Fill (PDF, JPG, PNG, WebP, SVG)
                    </p>
                    <p className="text-[11px] text-[#4B5563]">
                      Upload a product photo and/or PDF datasheet to attach files and prefill title, SKU, HSN, and specs.
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-md bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#16324F] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {extractingFiles ? "Processing..." : "Select PDF / Image(s)"}
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.svg,application/pdf,image/*"
                    className="hidden"
                    disabled={extractingFiles}
                    onChange={(e) => {
                      void handleSmartExtractFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {extractionFeedback && (
                <p className="rounded border border-[#10B981]/30 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#065F46]">
                  {extractionFeedback}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prodTitle">Product Title *</Label>
                <Input
                  id="prodTitle"
                  required
                  value={title}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTitle(next);
                    if (!slugTouched) {
                      setSlug(slugifyText(next));
                    }
                  }}
                  placeholder="Tabikut CNMG 120408-PM Carbide Turning Insert (Pack of 10)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prodSlug">URL Slug *</Label>
                <Input
                  id="prodSlug"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugifyText(e.target.value));
                  }}
                  placeholder="tabikut-cnmg-120408-pm"
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prodPrefix">SKU Prefix *</Label>
                <Input
                  id="prodPrefix"
                  required
                  value={skuPrefix}
                  onChange={(e) => setSkuPrefix(e.target.value.toUpperCase())}
                  placeholder="CNMG120408"
                  className="font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Brand *</Label>
                <Select
                  value={brandId}
                  onValueChange={(val) => {
                    setBrandId(val);
                    const b = brands.find((item) => item.id === val);
                    if (b && !editingProductId) {
                      setVendorTag(`${b.name} | Likedesign Cutters`);
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.parent
                          ? `${cat.parent.name} → ${cat.name}`
                          : cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prodVendorTag">Vendor Label *</Label>
                <Input
                  id="prodVendorTag"
                  required
                  value={vendorTag}
                  onChange={(e) => setVendorTag(e.target.value)}
                  placeholder="Tabikut | Likedesign Cutters"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="prodHsn">HSN Code *</Label>
                  <Input
                    id="prodHsn"
                    required
                    value={hsnCode}
                    onChange={(e) => setHsnCode(e.target.value)}
                    placeholder="82090010"
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prodGst">GST Rate (%) *</Label>
                  <Input
                    id="prodGst"
                    type="number"
                    min={0}
                    max={28}
                    required
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prodDesc">Description *</Label>
                <textarea
                  id="prodDesc"
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D1D5DB] accent-[#111827]"
                  />
                  Mark as &ldquo;New arrival&rdquo; badge
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D1D5DB] accent-[#111827]"
                  />
                  Feature on Homepage showcase
                </label>
              </div>
            </div>

            {/* Product Images URLs & Upload */}
            <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Product Images (URLs or Local Upload)</Label>
                <label className="inline-flex items-center gap-1.5 rounded-md border border-[#111827]/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingImage ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.svg"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) =>
                      void handleUploadImageFile(e.target.files?.[0])
                    }
                  />
                </label>
              </div>

              {images.length === 0 ? (
                <p className="rounded border border-dashed border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#6B7280]">
                  No images selected yet. Upload a product image, paste an image URL, or pick a category fallback below.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="flex items-center gap-2 rounded border border-[#E5E7EB] bg-white p-1.5"
                    >
                      <Image
                        src={imgUrl}
                        alt={`Product asset ${idx + 1}`}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded object-contain"
                      />
                      <span className="max-w-[160px] truncate font-mono text-[11px] text-[#4B5563]">
                        {imgUrl}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded p-1 text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://... or /images/tools/..."
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newImageUrl.trim()) {
                      setImages((prev) => [...prev, newImageUrl.trim()]);
                      setNewImageUrl("");
                    }
                  }}
                >
                  Add URL
                </Button>
                <Select
                  onValueChange={(preset) =>
                    setImages((prev) =>
                      prev.includes(preset) ? prev : [...prev, preset]
                    )
                  }
                >
                  <SelectTrigger className="sm:w-52 text-xs">
                    <SelectValue placeholder="Pick fallback icon..." />
                  </SelectTrigger>
                  <SelectContent>
                    {PRESET_CATEGORY_IMAGES.map((preset) => (
                      <SelectItem key={preset.url} value={preset.url}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Technical Datasheets & Catalog PDFs */}
            <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Label>Technical Datasheets / Catalogs (PDF)</Label>
                  <p className="text-[11px] text-[#6B7280]">
                    Shown as an embedded &amp; downloadable PDF on the storefront product page.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-md border border-[#111827]/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer">
                  <FileText className="h-3.5 w-3.5" />
                  {uploadingPdf ? "Uploading PDF..." : "Upload PDF"}
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    disabled={uploadingPdf}
                    onChange={(e) => {
                      void handleUploadPdfFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {documents.length === 0 ? (
                <p className="rounded border border-dashed border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#6B7280]">
                  No PDF datasheets attached yet (optional).
                </p>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc, idx) => (
                    <div
                      key={`${doc.url}-${idx}`}
                      className="flex flex-wrap items-center gap-2 rounded border border-[#E5E7EB] bg-white p-2"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      <Input
                        value={doc.name}
                        onChange={(e) =>
                          setDocuments((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, name: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Datasheet title"
                        className="h-7 flex-1 min-w-[160px] text-xs"
                      />
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] hover:underline"
                      >
                        Preview <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          setDocuments((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded p-1 text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                        aria-label="Remove PDF datasheet"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={newPdfName}
                  onChange={(e) => setNewPdfName(e.target.value)}
                  placeholder="PDF title (e.g., Technical Datasheet)"
                  className="sm:w-56 text-xs"
                />
                <Input
                  value={newPdfUrl}
                  onChange={(e) => setNewPdfUrl(e.target.value)}
                  placeholder="/uploads/datasheets/... or https://...pdf"
                  className="font-mono text-xs flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newPdfUrl.trim()) {
                      setDocuments((prev) => [
                        ...prev,
                        {
                          name: newPdfName.trim() || "Technical Datasheet (PDF)",
                          url: newPdfUrl.trim(),
                        },
                      ]);
                      setNewPdfName("");
                      setNewPdfUrl("");
                    }
                  }}
                >
                  Add PDF URL
                </Button>
              </div>
            </div>

            {/* Technical Specs Key-Value Editor */}
            <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <div className="flex items-center justify-between">
                <Label>Technical Specifications (Key / Value)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setSpecs((prev) => [...prev, { key: "", value: "" }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Spec Row
                </Button>
              </div>

              <div className="space-y-2">
                {specs.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                  >
                    <Input
                      value={row.key}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, key: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Spec Key (e.g. Hardness HRC)"
                      className="sm:col-span-5 text-xs"
                    />
                    <Input
                      value={row.value}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, value: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Spec Value (e.g. 58-62 HRC)"
                      className="sm:col-span-6 text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={specs.length === 1}
                      onClick={() =>
                        setSpecs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="sm:col-span-1 text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Nested ProductVariant Rows */}
            <div className="space-y-3 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Product Variants (SKU, Option, Price, MRP, Stock)</Label>
                  <p className="text-[11px] text-[#6B7280]">
                    Products with 2+ variants automatically render &ldquo;Choose options&rdquo; across the storefront
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      {
                        sku: "",
                        optionName: prev[0]?.optionName ?? "Size",
                        optionValue: "",
                        price: prev[0]?.price ?? "1000",
                        mrp: prev[0]?.mrp ?? "1250",
                        stockQty: "15",
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Variant
                </Button>
              </div>

              <div className="space-y-2.5">
                {variants.map((v, idx) => (
                  <div
                    key={v.id ?? `new-${idx}`}
                    className="grid grid-cols-2 gap-2 rounded-md border border-[#E5E7EB] bg-white p-2.5 sm:grid-cols-12"
                  >
                    <div className="col-span-2 sm:col-span-3 space-y-1">
                      <Label className="text-[10px]">SKU *</Label>
                      <Input
                        required
                        value={v.sku}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, sku: e.target.value.toUpperCase() }
                                : row
                            )
                          )
                        }
                        placeholder="TBK-CNMG-01"
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-[10px]">Option Label</Label>
                      <Input
                        required
                        value={v.optionName}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, optionName: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Grade"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-[10px]">Option Value *</Label>
                      <Input
                        required
                        value={v.optionValue}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, optionValue: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="T9125"
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-[10px]">Price (₹) *</Label>
                      <Input
                        type="number"
                        min={1}
                        step="0.01"
                        required
                        value={v.price}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, price: e.target.value } : row
                            )
                          )
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1 space-y-1">
                      <Label className="text-[10px]">MRP</Label>
                      <Input
                        type="number"
                        min={1}
                        step="0.01"
                        required
                        value={v.mrp}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, mrp: e.target.value } : row
                            )
                          )
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1 space-y-1">
                      <Label className="text-[10px]">Stock</Label>
                      <Input
                        type="number"
                        min={0}
                        required
                        value={v.stockQty}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, stockQty: e.target.value }
                                : row
                            )
                          )
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="flex items-end justify-end sm:col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={variants.length === 1}
                        onClick={() =>
                          setVariants((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="h-8 w-8 text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E5E7EB] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingForm}>
                {savingForm
                  ? "Saving..."
                  : editingProductId
                    ? "Save Product Changes"
                    : "Create Product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
