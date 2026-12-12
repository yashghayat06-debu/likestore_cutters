"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List as ListIcon,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";
import type { FacetedCatalogResult, SortOption } from "@/lib/catalog-filter";

interface CatalogExplorerProps {
  result: FacetedCatalogResult;
  hideBrandFilter?: boolean;
  hideSubCategoryFilter?: boolean;
  subCategoryTitle?: string;
}

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  relevant: "Relevance",
  bestselling: "Best selling",
  "alpha-asc": "Alphabetically, A-Z",
  "alpha-desc": "Alphabetically, Z-A",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  newest: "Date, new to old",
  rating: "Top rated",
};

interface FilterSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function FilterAccordion({
  title,
  defaultOpen = true,
  children,
}: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#E5E7EB] py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wide text-[#111827] hover:text-[#D97706] cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#6B7280] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function CatalogExplorer({
  result,
  hideBrandFilter = false,
  hideSubCategoryFilter = false,
  subCategoryTitle = "Product Type",
}: CatalogExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const boundMin = Math.floor(result.priceBounds.min);
  const boundMax = Math.max(boundMin + 100, Math.ceil(result.priceBounds.max));

  const [minPriceDraft, setMinPriceDraft] = useState(
    result.appliedFilters.minPrice !== undefined
      ? String(result.appliedFilters.minPrice)
      : ""
  );
  const [maxPriceDraft, setMaxPriceDraft] = useState(
    result.appliedFilters.maxPrice !== undefined
      ? String(result.appliedFilters.maxPrice)
      : ""
  );

  const sliderMinVal = Number(minPriceDraft || boundMin);
  const sliderMaxVal = Number(maxPriceDraft || boundMax);

  const pushQuery = (mutator: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams.toString());
    mutator(next);
    next.delete("page");
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
    });
  };

  const setPage = (pageNum: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (pageNum <= 1) next.delete("page");
    else next.set("page", String(pageNum));
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
    });
  };

  const toggleMultiParam = (key: "sub" | "brand" | "spec", value: string) => {
    pushQuery((params) => {
      const currentRaw = params.getAll(key).flatMap((v) => v.split(","));
      const cleanSet = new Set(currentRaw.map((v) => v.trim()).filter(Boolean));
      if (cleanSet.has(value)) {
        cleanSet.delete(value);
      } else {
        cleanSet.add(value);
      }
      params.delete(key);
      if (cleanSet.size > 0) {
        params.set(key, Array.from(cleanSet).join(","));
      }
    });
  };

  const setAvailabilityFilter = (target: "in-stock" | "out-of-stock") => {
    pushQuery((params) => {
      params.delete("inStock");
      if (result.appliedFilters.availability === target) {
        params.delete("availability");
      } else {
        params.set("availability", target);
      }
    });
  };

  const applyPriceRange = () => {
    pushQuery((params) => {
      const min = Number(minPriceDraft);
      const max = Number(maxPriceDraft);
      if (minPriceDraft.trim() && Number.isFinite(min) && min >= 0) {
        params.set("minPrice", String(min));
      } else {
        params.delete("minPrice");
      }
      if (maxPriceDraft.trim() && Number.isFinite(max) && max > 0) {
        params.set("maxPrice", String(max));
      } else {
        params.delete("maxPrice");
      }
    });
  };

  const clearAllFilters = () => {
    setMinPriceDraft("");
    setMaxPriceDraft("");
    const qParam = searchParams.get("q");
    const next = new URLSearchParams();
    if (qParam) next.set("q", qParam);
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
    });
  };

  const { appliedFilters } = result;
  const activeFilterCount =
    appliedFilters.subs.length +
    appliedFilters.brands.length +
    appliedFilters.specs.length +
    (appliedFilters.availability !== "all" ? 1 : 0) +
    (appliedFilters.minPrice !== undefined ||
    appliedFilters.maxPrice !== undefined
      ? 1
      : 0);

  const minPercent =
    boundMax > boundMin
      ? Math.max(
          0,
          Math.min(
            100,
            ((Math.min(sliderMinVal, sliderMaxVal) - boundMin) /
              (boundMax - boundMin)) *
              100
          )
        )
      : 0;
  const maxPercent =
    boundMax > boundMin
      ? Math.max(
          0,
          Math.min(
            100,
            ((Math.max(sliderMinVal, sliderMaxVal) - boundMin) /
              (boundMax - boundMin)) *
              100
          )
        )
      : 100;

  const renderSidebarContent = () => (
    <div className="divide-y divide-[#E5E7EB]">
      {/* Availability Facet */}
      <FilterAccordion title="Availability">
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-[#374151] hover:bg-[#FAF6E8]">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={appliedFilters.availability === "in-stock"}
                onChange={() => setAvailabilityFilter("in-stock")}
                className="h-4 w-4 rounded border-[#D1D5DB] accent-[#111827]"
              />
              <span>In stock</span>
            </span>
            <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[10px] text-[#6B7280]">
              {result.inStockCount}
            </span>
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-[#374151] hover:bg-[#FAF6E8]">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={appliedFilters.availability === "out-of-stock"}
                onChange={() => setAvailabilityFilter("out-of-stock")}
                className="h-4 w-4 rounded border-[#D1D5DB] accent-[#111827]"
              />
              <span>Out of stock</span>
            </span>
            <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[10px] text-[#6B7280]">
              {result.outOfStockCount}
            </span>
          </label>
        </div>
      </FilterAccordion>

      {/* Price Range Slider + Inputs */}
      <FilterAccordion title="Price Range (₹)">
        <div className="space-y-3">
          <div className="relative flex h-6 items-center">
            <div className="h-1.5 w-full rounded-full bg-[#E5E7EB]">
              <div
                className="absolute h-1.5 rounded-full bg-[#FFD400]"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(2, maxPercent - minPercent)}%`,
                }}
              />
            </div>
            <input
              type="range"
              aria-label="Minimum price slider"
              min={boundMin}
              max={boundMax}
              step={50}
              value={Math.min(sliderMinVal, sliderMaxVal)}
              onChange={(e) => setMinPriceDraft(e.target.value)}
              className="pointer-events-auto absolute inset-0 h-6 w-full cursor-pointer appearance-none bg-transparent accent-[#111827] opacity-75"
            />
            <input
              type="range"
              aria-label="Maximum price slider"
              min={boundMin}
              max={boundMax}
              step={50}
              value={Math.max(sliderMinVal, sliderMaxVal)}
              onChange={(e) => setMaxPriceDraft(e.target.value)}
              className="pointer-events-auto absolute inset-0 h-6 w-full cursor-pointer appearance-none bg-transparent accent-[#111827] opacity-75"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-[10px] font-semibold uppercase text-[#6B7280]">
                Min ₹
              </label>
              <Input
                type="number"
                value={minPriceDraft}
                onChange={(e) => setMinPriceDraft(e.target.value)}
                placeholder={String(boundMin)}
                className="h-8 text-xs"
              />
            </div>
            <span className="mt-4 text-xs text-[#6B7280]">–</span>
            <div className="flex-1">
              <label className="mb-1 block text-[10px] font-semibold uppercase text-[#6B7280]">
                Max ₹
              </label>
              <Input
                type="number"
                value={maxPriceDraft}
                onChange={(e) => setMaxPriceDraft(e.target.value)}
                placeholder={String(boundMax)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
            <span>Range: {formatINR(boundMin)}</span>
            <span>{formatINR(boundMax)}</span>
          </div>

          <Button
            type="button"
            size="sm"
            variant="dark"
            onClick={applyPriceRange}
            className="h-8 w-full text-xs"
          >
            Apply Price Filter
          </Button>
        </div>
      </FilterAccordion>

      {/* Subcategories */}
      {!hideSubCategoryFilter && result.subCategoryFacets.length > 0 && (
        <FilterAccordion title={subCategoryTitle}>
          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {result.subCategoryFacets.map((item) => {
              const checked = appliedFilters.subs.includes(item.value);
              return (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-[#374151] hover:bg-[#FAF6E8]"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMultiParam("sub", item.value)}
                      className="h-3.5 w-3.5 rounded border-[#D1D5DB] accent-[#111827]"
                    />
                    <span className="line-clamp-1">{item.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#6B7280]">
                    ({item.count})
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordion>
      )}

      {/* Brands */}
      {!hideBrandFilter && result.brandFacets.length > 0 && (
        <FilterAccordion title="Brand">
          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {result.brandFacets.map((item) => {
              const checked = appliedFilters.brands.includes(item.value);
              return (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-[#374151] hover:bg-[#FAF6E8]"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMultiParam("brand", item.value)}
                      className="h-3.5 w-3.5 rounded border-[#D1D5DB] accent-[#111827]"
                    />
                    <span className="line-clamp-1">{item.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#6B7280]">
                    ({item.count})
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordion>
      )}

      {/* Technical Specs Facets */}
      {result.specFacets.map((group) => (
        <FilterAccordion
          key={group.key}
          title={group.key}
          defaultOpen={false}
        >
          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {group.options.map((option) => {
              const specToken = `${group.key}:${option.value}`;
              const checked = appliedFilters.specs.some(
                (s) => s.key === group.key && s.value === option.value
              );
              return (
                <label
                  key={specToken}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs text-[#374151] hover:bg-[#FAF6E8]"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMultiParam("spec", specToken)}
                      className="h-3.5 w-3.5 rounded border-[#D1D5DB] accent-[#111827]"
                    />
                    <span className="line-clamp-1">{option.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#6B7280]">
                    ({option.count})
                  </span>
                </label>
              );
            })}
          </div>
        </FilterAccordion>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Filter className="h-4 w-4 text-[#D97706]" />
              Filter Tools
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#D97706] hover:underline cursor-pointer"
              >
                Reset ({activeFilterCount})
              </button>
            )}
          </div>
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 space-y-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex lg:hidden items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF6E8] px-3 py-1.5 text-xs font-bold text-[#111827] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <p className="text-xs sm:text-sm text-[#4B5563]">
              Showing{" "}
              <span className="font-bold text-[#111827]">
                {result.totalCount}
              </span>{" "}
              {result.totalCount === 1 ? "tool" : "tools"}
              {isPending && (
                <span className="ml-2 text-xs text-[#D97706]">Updating...</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Grid / List View Switcher */}
            <div className="hidden sm:flex items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#FFD400] text-[#111827] shadow-2xs"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#FFD400] text-[#111827] shadow-2xs"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                <ListIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Sort Dropdown */}
            <label className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
              <span className="hidden sm:inline">Sort by:</span>
              <select
                value={appliedFilters.sort}
                onChange={(e) => {
                  const val = e.target.value as SortOption;
                  pushQuery((params) => {
                    if (val === "featured") params.delete("sort");
                    else params.set("sort", val);
                  });
                }}
                className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#111827] focus:border-[#111827] focus:outline-none"
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                  <option key={opt} value={opt}>
                    {SORT_LABELS[opt]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {appliedFilters.availability !== "all" && (
              <button
                type="button"
                onClick={() =>
                  setAvailabilityFilter(
                    appliedFilters.availability === "in-stock"
                      ? "in-stock"
                      : "out-of-stock"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400] bg-[#FAF6E8] px-3 py-1 text-xs font-semibold text-[#111827] cursor-pointer"
              >
                {appliedFilters.availability === "in-stock"
                  ? "In stock"
                  : "Out of stock"}
                <X className="h-3 w-3" />
              </button>
            )}

            {(appliedFilters.minPrice !== undefined ||
              appliedFilters.maxPrice !== undefined) && (
              <button
                type="button"
                onClick={() => {
                  setMinPriceDraft("");
                  setMaxPriceDraft("");
                  pushQuery((params) => {
                    params.delete("minPrice");
                    params.delete("maxPrice");
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD400] bg-[#FAF6E8] px-3 py-1 text-xs font-semibold text-[#111827] cursor-pointer"
              >
                Price:{" "}
                {appliedFilters.minPrice !== undefined
                  ? formatINR(appliedFilters.minPrice)
                  : "₹0"}{" "}
                –{" "}
                {appliedFilters.maxPrice !== undefined
                  ? formatINR(appliedFilters.maxPrice)
                  : "Any"}
                <X className="h-3 w-3" />
              </button>
            )}

            {appliedFilters.subs.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => toggleMultiParam("sub", sub)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#111827] hover:border-[#FFD400] cursor-pointer"
              >
                {result.subCategoryFacets.find((f) => f.value === sub)?.label ??
                  sub}
                <X className="h-3 w-3" />
              </button>
            ))}

            {appliedFilters.brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => toggleMultiParam("brand", brand)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#111827] hover:border-[#FFD400] cursor-pointer"
              >
                Brand:{" "}
                {result.brandFacets.find((f) => f.value === brand)?.label ??
                  brand}
                <X className="h-3 w-3" />
              </button>
            ))}

            {appliedFilters.specs.map((spec) => {
              const token = `${spec.key}:${spec.value}`;
              return (
                <button
                  key={token}
                  type="button"
                  onClick={() => toggleMultiParam("spec", token)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#111827] hover:border-[#FFD400] cursor-pointer"
                >
                  {spec.key}: {spec.value}
                  <X className="h-3 w-3" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97706] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Clear all
            </button>
          </div>
        )}

        {/* Product Grid or List */}
        {result.products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#FAF6E8]/50 px-6 py-16 text-center">
            <h3 className="text-base font-bold text-[#111827]">
              No matching CNC tools found
            </h3>
            <p className="mt-1.5 text-sm text-[#6B7280]">
              Try adjusting your price range, availability toggle, or brand
              filters.
            </p>
            {activeFilterCount > 0 && (
              <Button
                type="button"
                onClick={clearAllFilters}
                className="mt-4"
              >
                Reset all filters
              </Button>
            )}
          </div>
        ) : viewMode === "list" ? (
          <div className="flex flex-col gap-3">
            {result.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                viewMode="list"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {result.products.map((product) => (
              <ProductCard key={product.id} product={product} viewMode="grid" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {result.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page <= 1}
              onClick={() => setPage(result.page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      pageNum === result.page
                        ? "bg-[#FFD400] text-[#111827]"
                        : "border border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#FAF6E8]"
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page >= result.totalPages}
              onClick={() => setPage(result.page + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Mobile Slide-Over Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAF6E8] px-4 py-3.5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                <Filter className="h-4 w-4 text-[#D97706]" />
                Filters
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-md p-1 text-[#4B5563] hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-2">
              {renderSidebarContent()}
            </div>
            <div className="border-t border-[#E5E7EB] p-4">
              <Button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full"
              >
                View {result.totalCount} Tools
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
