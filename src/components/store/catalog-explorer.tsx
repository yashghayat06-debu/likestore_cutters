"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProductCard } from "@/components/store/product-card";
import { formatINR } from "@/lib/format";
import type {
  FacetedCatalogResult,
  ParsedCatalogQuery,
  SortOption,
} from "@/lib/catalog-filter";

interface CatalogExplorerProps {
  result: FacetedCatalogResult;
  hideBrandFilter?: boolean;
  subCategoryTitle?: string;
}

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  newest: "Newest Arrivals",
  rating: "Highest Rated",
};

function buildUrlSearchParams(query: ParsedCatalogQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.subs.length > 0) params.set("sub", query.subs.join(","));
  if (query.brands.length > 0) params.set("brand", query.brands.join(","));
  if (query.inStock) params.set("inStock", "1");
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice));
  for (const s of query.specs) {
    params.append("spec", `${s.key}::${s.value}`);
  }
  if (query.sort !== "featured") params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  return params.toString();
}

export function CatalogExplorer({
  result,
  hideBrandFilter = false,
  subCategoryTitle = "Sub-Categories",
}: CatalogExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const {
    products,
    totalCount,
    page,
    pageSize,
    totalPages,
    subCategoryFacets,
    brandFacets,
    specFacets,
    priceBounds,
    appliedFilters,
  } = result;

  const [minInput, setMinInput] = useState(
    appliedFilters.minPrice !== undefined ? String(appliedFilters.minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState(
    appliedFilters.maxPrice !== undefined ? String(appliedFilters.maxPrice) : ""
  );

  const pushQuery = (next: ParsedCatalogQuery) => {
    const qs = buildUrlSearchParams(next);
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleSub = (slug: string) => {
    const exists = appliedFilters.subs.includes(slug);
    const nextSubs = exists
      ? appliedFilters.subs.filter((s) => s !== slug)
      : [...appliedFilters.subs, slug];
    pushQuery({ ...appliedFilters, subs: nextSubs, page: 1 });
  };

  const toggleBrand = (slug: string) => {
    const exists = appliedFilters.brands.includes(slug);
    const nextBrands = exists
      ? appliedFilters.brands.filter((b) => b !== slug)
      : [...appliedFilters.brands, slug];
    pushQuery({ ...appliedFilters, brands: nextBrands, page: 1 });
  };

  const toggleSpec = (key: string, value: string) => {
    const exists = appliedFilters.specs.some(
      (s) => s.key === key && s.value === value
    );
    const nextSpecs = exists
      ? appliedFilters.specs.filter((s) => !(s.key === key && s.value === value))
      : [...appliedFilters.specs, { key, value }];
    pushQuery({ ...appliedFilters, specs: nextSpecs, page: 1 });
  };

  const toggleInStock = () => {
    pushQuery({
      ...appliedFilters,
      inStock: !appliedFilters.inStock,
      page: 1,
    });
  };

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = minInput.trim() ? Number(minInput) : undefined;
    const maxVal = maxInput.trim() ? Number(maxInput) : undefined;
    pushQuery({
      ...appliedFilters,
      minPrice:
        minVal !== undefined && Number.isFinite(minVal) && minVal >= 0
          ? minVal
          : undefined,
      maxPrice:
        maxVal !== undefined && Number.isFinite(maxVal) && maxVal >= 0
          ? maxVal
          : undefined,
      page: 1,
    });
  };

  const clearAllFilters = () => {
    setMinInput("");
    setMaxInput("");
    pushQuery({
      q: appliedFilters.q,
      subs: [],
      brands: [],
      inStock: false,
      minPrice: undefined,
      maxPrice: undefined,
      specs: [],
      sort: appliedFilters.sort,
      page: 1,
    });
  };

  // Build active filter chips
  const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

  for (const subSlug of appliedFilters.subs) {
    const match = subCategoryFacets.find((f) => f.value === subSlug);
    chips.push({
      id: `sub-${subSlug}`,
      label: `Category: ${match?.label ?? subSlug}`,
      onRemove: () => toggleSub(subSlug),
    });
  }

  for (const bSlug of appliedFilters.brands) {
    const match = brandFacets.find((f) => f.value === bSlug);
    chips.push({
      id: `brand-${bSlug}`,
      label: `Brand: ${match?.label ?? bSlug}`,
      onRemove: () => toggleBrand(bSlug),
    });
  }

  if (appliedFilters.inStock) {
    chips.push({
      id: "in-stock",
      label: "In Stock Only",
      onRemove: toggleInStock,
    });
  }

  if (
    appliedFilters.minPrice !== undefined ||
    appliedFilters.maxPrice !== undefined
  ) {
    const minLabel =
      appliedFilters.minPrice !== undefined
        ? formatINR(appliedFilters.minPrice)
        : formatINR(priceBounds.min);
    const maxLabel =
      appliedFilters.maxPrice !== undefined
        ? formatINR(appliedFilters.maxPrice)
        : formatINR(priceBounds.max);
    chips.push({
      id: "price",
      label: `Price: ${minLabel} – ${maxLabel}`,
      onRemove: () => {
        setMinInput("");
        setMaxInput("");
        pushQuery({
          ...appliedFilters,
          minPrice: undefined,
          maxPrice: undefined,
          page: 1,
        });
      },
    });
  }

  for (const spec of appliedFilters.specs) {
    chips.push({
      id: `spec-${spec.key}-${spec.value}`,
      label: `${spec.key}: ${spec.value}`,
      onRemove: () => toggleSpec(spec.key, spec.value),
    });
  }

  const filterSidebarContent = (
    <div className="space-y-5 text-xs">
      {/* Availability Toggle */}
      <div className="rounded-md border border-[#E5E7EB] bg-white p-3.5">
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="font-bold text-[#111827]">In Stock Only</span>
          <button
            type="button"
            role="switch"
            aria-checked={appliedFilters.inStock}
            onClick={toggleInStock}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              appliedFilters.inStock ? "bg-[#0F2942]" : "bg-[#D1D5DB]"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                appliedFilters.inStock ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </label>
      </div>

      {/* Sub-categories */}
      {subCategoryFacets.length > 1 && (
        <div className="rounded-md border border-[#E5E7EB] bg-white p-3.5 space-y-2.5">
          <h3 className="font-bold uppercase tracking-wider text-[11px] text-[#374151]">
            {subCategoryTitle}
          </h3>
          <ul className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {subCategoryFacets.map((sub) => {
              const checked = appliedFilters.subs.includes(sub.value);
              return (
                <li key={sub.value}>
                  <button
                    type="button"
                    onClick={() => toggleSub(sub.value)}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs text-[#111827] hover:text-[#0F2942] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#0F2942] bg-[#0F2942] text-white"
                            : "border-[#D1D5DB] bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate">{sub.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      ({sub.count})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Brand Multi-Select */}
      {!hideBrandFilter && brandFacets.length > 1 && (
        <div className="rounded-md border border-[#E5E7EB] bg-white p-3.5 space-y-2.5">
          <h3 className="font-bold uppercase tracking-wider text-[11px] text-[#374151]">
            Brands
          </h3>
          <ul className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {brandFacets.map((brand) => {
              const checked = appliedFilters.brands.includes(brand.value);
              return (
                <li key={brand.value}>
                  <button
                    type="button"
                    onClick={() => toggleBrand(brand.value)}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs text-[#111827] hover:text-[#0F2942] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#0F2942] bg-[#0F2942] text-white"
                            : "border-[#D1D5DB] bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate">{brand.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      ({brand.count})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Price Range */}
      <div className="rounded-md border border-[#E5E7EB] bg-white p-3.5 space-y-2.5">
        <h3 className="font-bold uppercase tracking-wider text-[11px] text-[#374151]">
          Price Range (₹)
        </h3>
        <form onSubmit={applyPriceRange} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              placeholder={`Min (${priceBounds.min})`}
              className="h-8 text-xs"
            />
            <Input
              type="number"
              min={0}
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              placeholder={`Max (${priceBounds.max})`}
              className="h-8 text-xs"
            />
          </div>
          <Button type="submit" size="sm" variant="outline" className="w-full h-7 text-xs">
            Apply Price Filter
          </Button>
        </form>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            { label: "≤ ₹500", min: undefined, max: 500 },
            { label: "₹500–₹2,000", min: 500, max: 2000 },
            { label: "> ₹2,000", min: 2001, max: undefined },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinInput(preset.min !== undefined ? String(preset.min) : "");
                setMaxInput(preset.max !== undefined ? String(preset.max) : "");
                pushQuery({
                  ...appliedFilters,
                  minPrice: preset.min,
                  maxPrice: preset.max,
                  page: 1,
                });
              }}
              className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 text-[10px] font-medium text-[#374151] hover:border-[#0F2942] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Technical Spec Facets */}
      {specFacets.map((group) => (
        <div
          key={group.key}
          className="rounded-md border border-[#E5E7EB] bg-white p-3.5 space-y-2.5"
        >
          <h3 className="font-bold uppercase tracking-wider text-[11px] text-[#374151]">
            {group.key}
          </h3>
          <ul className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {group.options.map((opt) => {
              const checked = appliedFilters.specs.some(
                (s) => s.key === group.key && s.value === opt.value
              );
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => toggleSpec(group.key, opt.value)}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs text-[#111827] hover:text-[#0F2942] cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#0F2942] bg-[#0F2942] text-white"
                            : "border-[#D1D5DB] bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate" title={opt.label}>
                        {opt.label}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      ({opt.count})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  const startNum = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endNum = Math.min(page * pageSize, totalCount);

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-72 shrink-0 lg:sticky lg:top-32 lg:self-start lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto lg:pr-1">
        {filterSidebarContent}
      </aside>

      {/* Mobile Filter Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-full max-w-xs p-0">
          <SheetHeader className="bg-[#0F2942] pr-10 text-white">
            <SheetTitle className="text-left text-white">
              Technical Filters ({chips.length})
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-4">
            {filterSidebarContent}
          </div>
          <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] p-3 flex gap-2">
            {chips.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllFilters}
                className="flex-1"
              >
                Clear all
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => setMobileOpen(false)}
              className="flex-1"
            >
              Show {totalCount} tools
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 space-y-4">
        {/* Toolbar: Mobile Filter Trigger + Count + Sort */}
        <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 sm:px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
              {chips.length > 0 && (
                <span className="ml-1 rounded-full bg-[#0F2942] px-1.5 text-[10px] text-white">
                  {chips.length}
                </span>
              )}
            </Button>
            <p className="text-xs text-[#4B5563]">
              Showing <strong className="text-[#111827]">{startNum}–{endNum}</strong> of{" "}
              <strong className="text-[#111827]">{totalCount}</strong> tools
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="shrink-0 text-xs font-medium text-[#6B7280]">Sort by:</span>
            <Select
              value={appliedFilters.sort}
              onValueChange={(val) =>
                pushQuery({
                  ...appliedFilters,
                  sort: val as SortOption,
                  page: 1,
                })
              }
            >
              <SelectTrigger className="h-8 flex-1 sm:w-44 text-xs bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SORT_LABELS).map(([val, label]) => (
                  <SelectItem key={val} value={val} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F2942]/30 bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#0F2942] hover:bg-[#DBEAFE] cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results Grid */}
        {products.length === 0 ? (
          <div className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-10 text-center space-y-2">
            <Wrench className="mx-auto h-8 w-8 text-[#9CA3AF]" />
            <p className="text-sm font-bold text-[#111827]">
              No CNC tools matched your active filters
            </p>
            <p className="text-xs text-[#6B7280]">
              Try clearing one or more technical filters or expanding the price range.
            </p>
            {chips.length > 0 && (
              <Button type="button" size="sm" onClick={clearAllFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* URL-Synced Pagination */}
        {totalPages > 1 && (
          <nav
            className="flex flex-wrap items-center justify-center gap-1.5 border-t border-[#E5E7EB] pt-5"
            aria-label="Pagination"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => pushQuery({ ...appliedFilters, page: page - 1 })}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pNum = idx + 1;
              return (
                <Button
                  key={pNum}
                  type="button"
                  size="sm"
                  variant={pNum === page ? "default" : "outline"}
                  onClick={() => pushQuery({ ...appliedFilters, page: pNum })}
                >
                  {pNum}
                </Button>
              );
            })}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => pushQuery({ ...appliedFilters, page: page + 1 })}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
