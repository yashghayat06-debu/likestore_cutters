"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderTree, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  parentId: string | null;
  parentName: string | null;
  displayOrder: number;
  productCount: number;
  childCount: number;
}

export interface AdminBrandRow {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  description: string | null;
  productCount: number;
}

interface CategoriesManagerClientProps {
  initialCategories: AdminCategoryRow[];
  initialBrands: AdminBrandRow[];
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CategoriesManagerClient({
  initialCategories,
  initialBrands,
}: CategoriesManagerClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [brands, setBrands] = useState(initialBrands);

  // Category Form State
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catImage, setCatImage] = useState(
    "/images/categories/carbide-end-mills.svg"
  );
  const [catParentId, setCatParentId] = useState("");
  const [catOrder, setCatOrder] = useState("10");

  // Brand Form State
  const [editBrandId, setEditBrandId] = useState<string | null>(null);
  const [brandName, setBrandName] = useState("");
  const [brandSlug, setBrandSlug] = useState("");
  const [brandLogo, setBrandLogo] = useState("/images/brands/tabikut.svg");
  const [brandDesc, setBrandDesc] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const resetCategoryForm = () => {
    setEditCatId(null);
    setCatName("");
    setCatSlug("");
    setCatImage("/images/categories/carbide-end-mills.svg");
    setCatParentId("");
    setCatOrder("10");
  };

  const resetBrandForm = () => {
    setEditBrandId(null);
    setBrandName("");
    setBrandSlug("");
    setBrandLogo("/images/brands/tabikut.svg");
    setBrandDesc("");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        name: catName.trim(),
        slug: (catSlug || toSlug(catName)).trim(),
        imageUrl: catImage.trim(),
        parentId: catParentId || null,
        displayOrder: Number(catOrder) || 0,
      };
      const res = await fetch(
        editCatId
          ? `/api/admin/categories/${editCatId}`
          : "/api/admin/categories",
        {
          method: editCatId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as {
        category?: {
          id: string;
          name: string;
          slug: string;
          imageUrl: string;
          parentId: string | null;
          parent: { id: string; name: string } | null;
          displayOrder: number;
          _count: { products: number; children: number };
        };
        error?: string;
      };
      if (!res.ok || !data.category) {
        setFeedback({
          ok: false,
          text: data.error ?? "Unable to save category.",
        });
        return;
      }

      const mapped: AdminCategoryRow = {
        id: data.category.id,
        name: data.category.name,
        slug: data.category.slug,
        imageUrl: data.category.imageUrl,
        parentId: data.category.parentId,
        parentName: data.category.parent?.name ?? null,
        displayOrder: data.category.displayOrder,
        productCount: data.category._count.products,
        childCount: data.category._count.children,
      };

      setCategories((prev) =>
        editCatId
          ? prev.map((c) => (c.id === editCatId ? mapped : c))
          : [...prev, mapped]
      );
      resetCategoryForm();
      setFeedback({
        ok: true,
        text: `Category "${mapped.name}" saved.`,
      });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error saving category." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (cat: AdminCategoryRow) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedback({
        ok: false,
        text: data.error ?? "Cannot delete category.",
      });
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setFeedback({ ok: true, text: `Deleted category "${cat.name}".` });
    router.refresh();
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        name: brandName.trim(),
        slug: (brandSlug || toSlug(brandName)).trim(),
        logoUrl: brandLogo.trim(),
        description: brandDesc.trim(),
      };
      const res = await fetch(
        editBrandId ? `/api/admin/brands/${editBrandId}` : "/api/admin/brands",
        {
          method: editBrandId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as {
        brand?: {
          id: string;
          name: string;
          slug: string;
          logoUrl: string;
          description: string | null;
          _count: { products: number };
        };
        error?: string;
      };
      if (!res.ok || !data.brand) {
        setFeedback({ ok: false, text: data.error ?? "Unable to save brand." });
        return;
      }

      const mapped: AdminBrandRow = {
        id: data.brand.id,
        name: data.brand.name,
        slug: data.brand.slug,
        logoUrl: data.brand.logoUrl,
        description: data.brand.description,
        productCount: data.brand._count.products,
      };
      setBrands((prev) =>
        editBrandId
          ? prev.map((b) => (b.id === editBrandId ? mapped : b))
          : [...prev, mapped]
      );
      resetBrandForm();
      setFeedback({ ok: true, text: `Brand "${mapped.name}" saved.` });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error saving brand." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBrand = async (brand: AdminBrandRow) => {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/brands/${brand.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedback({ ok: false, text: data.error ?? "Cannot delete brand." });
      return;
    }
    setBrands((prev) => prev.filter((b) => b.id !== brand.id));
    setFeedback({ ok: true, text: `Deleted brand "${brand.name}".` });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
          Categories &amp; OEM Brands Management
        </h1>
        <p className="text-xs text-[#6B7280]">
          Organize storefront mega-menu departments, subcategories, and
          authorized cutting-tool manufacturers
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-semibold ${
            feedback.ok
              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
              : "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories" className="gap-1.5 text-xs">
            <FolderTree className="h-3.5 w-3.5" />
            Categories ({categories.length})
          </TabsTrigger>
          <TabsTrigger value="brands" className="gap-1.5 text-xs">
            <Tag className="h-3.5 w-3.5" />
            Brands ({brands.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-4 h-fit">
              <CardHeader className="border-b border-[#E5E7EB]">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Plus className="h-4 w-4 text-[#D97706]" />
                  {editCatId ? "Edit Category" : "Add Category"}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form
                  onSubmit={(e) => void handleSaveCategory(e)}
                  className="space-y-3 text-xs"
                >
                  <div className="space-y-1">
                    <Label htmlFor="catName">Name *</Label>
                    <Input
                      id="catName"
                      required
                      value={catName}
                      onChange={(e) => {
                        setCatName(e.target.value);
                        if (!editCatId) setCatSlug(toSlug(e.target.value));
                      }}
                      placeholder="Solid Carbide End Mills"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="catSlug">URL Slug *</Label>
                    <Input
                      id="catSlug"
                      required
                      value={catSlug}
                      onChange={(e) => setCatSlug(toSlug(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="catParent">Parent Category</Label>
                    <select
                      id="catParent"
                      value={catParentId}
                      onChange={(e) => setCatParentId(e.target.value)}
                      className="h-9 w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 text-xs"
                    >
                      <option value="">None (Top-Level Department)</option>
                      {categories
                        .filter((c) => c.id !== editCatId && !c.parentId)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="catImg">Image Asset Path *</Label>
                    <Input
                      id="catImg"
                      required
                      value={catImage}
                      onChange={(e) => setCatImage(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="catOrder">Display Order</Label>
                    <Input
                      id="catOrder"
                      type="number"
                      min={0}
                      value={catOrder}
                      onChange={(e) => setCatOrder(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={saving} className="flex-1">
                      {saving
                        ? "Saving..."
                        : editCatId
                        ? "Save Changes"
                        : "Create Category"}
                    </Button>
                    {editCatId && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetCategoryForm}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase text-[#4B5563]">
                      <tr>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Parent</th>
                        <th className="px-4 py-3 text-right">Order</th>
                        <th className="px-4 py-3 text-right">Products</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {categories.map((cat) => (
                        <tr key={cat.id} className="hover:bg-[#FAF6E8]/40">
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#111827]">
                              {cat.name}
                            </p>
                            <p className="font-mono text-[10px] text-[#6B7280]">
                              /{cat.slug}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-[#4B5563]">
                            {cat.parentName ?? "Top-Level"}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {cat.displayOrder}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold">
                            {cat.productCount}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <Button
                                type="button"
                                size="sm" className="h-7 px-2 text-xs"
                                variant="outline"
                                onClick={() => {
                                  setEditCatId(cat.id);
                                  setCatName(cat.name);
                                  setCatSlug(cat.slug);
                                  setCatImage(cat.imageUrl);
                                  setCatParentId(cat.parentId ?? "");
                                  setCatOrder(String(cat.displayOrder));
                                }}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => void handleDeleteCategory(cat)}
                                className="h-7 px-2 text-xs text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="brands" className="mt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-4 h-fit">
              <CardHeader className="border-b border-[#E5E7EB]">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Plus className="h-4 w-4 text-[#D97706]" />
                  {editBrandId ? "Edit Brand" : "Add Brand"}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form
                  onSubmit={(e) => void handleSaveBrand(e)}
                  className="space-y-3 text-xs"
                >
                  <div className="space-y-1">
                    <Label htmlFor="brName">Brand Name *</Label>
                    <Input
                      id="brName"
                      required
                      value={brandName}
                      onChange={(e) => {
                        setBrandName(e.target.value);
                        if (!editBrandId) setBrandSlug(toSlug(e.target.value));
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="brSlug">Slug *</Label>
                    <Input
                      id="brSlug"
                      required
                      value={brandSlug}
                      onChange={(e) => setBrandSlug(toSlug(e.target.value))}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="brLogo">Logo URL *</Label>
                    <Input
                      id="brLogo"
                      required
                      value={brandLogo}
                      onChange={(e) => setBrandLogo(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="brDesc">Description</Label>
                    <textarea
                      id="brDesc"
                      rows={3}
                      value={brandDesc}
                      onChange={(e) => setBrandDesc(e.target.value)}
                      className="w-full rounded-md border border-[#E5E7EB] p-2 text-xs"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button type="submit" disabled={saving} className="flex-1">
                      {saving
                        ? "Saving..."
                        : editBrandId
                        ? "Save Brand"
                        : "Create Brand"}
                    </Button>
                    {editBrandId && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetBrandForm}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase text-[#4B5563]">
                      <tr>
                        <th className="px-4 py-3">Brand</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3 text-right">Products</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {brands.map((brand) => (
                        <tr key={brand.id} className="hover:bg-[#FAF6E8]/40">
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#111827]">
                              {brand.name}
                            </p>
                            <p className="font-mono text-[10px] text-[#6B7280]">
                              /{brand.slug}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-[#4B5563] max-w-xs truncate">
                            {brand.description ?? "—"}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold">
                            {brand.productCount}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <Button
                                type="button"
                                size="sm" className="h-7 px-2 text-xs"
                                variant="outline"
                                onClick={() => {
                                  setEditBrandId(brand.id);
                                  setBrandName(brand.name);
                                  setBrandSlug(brand.slug);
                                  setBrandLogo(brand.logoUrl);
                                  setBrandDesc(brand.description ?? "");
                                }}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => void handleDeleteBrand(brand)}
                                className="h-7 px-2 text-xs text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
