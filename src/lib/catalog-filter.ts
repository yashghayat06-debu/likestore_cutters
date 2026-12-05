import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import type { ProductCardData } from "@/types/catalog";

export const SORT_OPTIONS = [
  "featured",
  "price-asc",
  "price-desc",
  "newest",
  "rating",
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];

export interface FacetItem {
  value: string;
  label: string;
  count: number;
}

export interface SpecFacetGroup {
  key: string;
  options: FacetItem[];
}

export interface ParsedCatalogQuery {
  q: string;
  subs: string[];
  brands: string[];
  inStock: boolean;
  minPrice?: number;
  maxPrice?: number;
  specs: Array<{ key: string; value: string }>;
  sort: SortOption;
  page: number;
}

export interface FacetedCatalogResult {
  products: ProductCardData[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  subCategoryFacets: FacetItem[];
  brandFacets: FacetItem[];
  specFacets: SpecFacetGroup[];
  priceBounds: { min: number; max: number };
  appliedFilters: ParsedCatalogQuery;
}

const rawParamsSchema = z.object({
  q: z.string().optional(),
  sub: z.union([z.string(), z.array(z.string())]).optional(),
  brand: z.union([z.string(), z.array(z.string())]).optional(),
  inStock: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  spec: z.union([z.string(), z.array(z.string())]).optional(),
  sort: z.enum(SORT_OPTIONS).optional(),
  page: z.string().optional(),
});

function toArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  const rawList = Array.isArray(val) ? val : [val];
  return rawList
    .flatMap((entry) => entry.split(","))
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseCatalogSearchParams(
  raw: Record<string, string | string[] | undefined>
): ParsedCatalogQuery {
  const safeSort =
    typeof raw.sort === "string" &&
    (SORT_OPTIONS as readonly string[]).includes(raw.sort)
      ? (raw.sort as SortOption)
      : "featured";

  const parsed = rawParamsSchema.safeParse({
    ...raw,
    sort: safeSort,
  });

  const data = parsed.success ? parsed.data : {};
  const minRaw = data.minPrice ? Number(data.minPrice) : undefined;
  const maxRaw = data.maxPrice ? Number(data.maxPrice) : undefined;
  const pageRaw = data.page ? Number.parseInt(data.page, 10) : 1;

  const specTokens = Array.isArray(data.spec)
    ? data.spec
    : data.spec
      ? [data.spec]
      : [];

  const specs = specTokens
    .map((token) => {
      const sepIndex = token.indexOf("::");
      if (sepIndex <= 0) return null;
      return {
        key: token.slice(0, sepIndex).trim(),
        value: token.slice(sepIndex + 2).trim(),
      };
    })
    .filter((entry): entry is { key: string; value: string } =>
      Boolean(entry && entry.key && entry.value)
    );

  return {
    q: (data.q ?? "").trim(),
    subs: toArray(data.sub),
    brands: toArray(data.brand),
    inStock: data.inStock === "1" || data.inStock === "true",
    minPrice:
      minRaw !== undefined && Number.isFinite(minRaw) && minRaw >= 0
        ? minRaw
        : undefined,
    maxPrice:
      maxRaw !== undefined && Number.isFinite(maxRaw) && maxRaw >= 0
        ? maxRaw
        : undefined,
    specs,
    sort: safeSort,
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
  };
}

const PRIORITY_SPEC_KEYS = [
  "Standard",
  "Grade",
  "Coating",
  "Hardness Rating",
  "Hardness",
  "Taper",
  "Spindle Taper",
  "Taper Fit",
  "Taper Compatibility",
  "Series",
  "Material",
  "Flutes",
  "Coolant",
  "Runout Accuracy",
  "Thread Standard",
];

function getMinPrice(product: ProductCardData): number {
  if (product.variants.length === 0) return 0;
  return Math.min(...product.variants.map((v) => v.price));
}

function hasStock(product: ProductCardData): boolean {
  return product.variants.some((v) => v.stockQty > 0);
}

interface RawProductRow extends ProductCardData {
  description: string;
  specsJson: string;
  createdAt: Date;
}

export async function queryFacetedCatalog(options: {
  categoryIds?: string[];
  brandSlug?: string;
  onlyNewArrivals?: boolean;
  onlyDeals?: boolean;
  query: ParsedCatalogQuery;
  pageSize?: number;
}): Promise<FacetedCatalogResult> {
  const {
    categoryIds,
    brandSlug,
    onlyNewArrivals = false,
    onlyDeals = false,
    query,
    pageSize = 12,
  } = options;

  const baseProducts = await prisma.product.findMany({
    where: {
      ...(categoryIds && categoryIds.length > 0
        ? { categoryId: { in: categoryIds } }
        : {}),
      ...(brandSlug ? { brand: { slug: brandSlug } } : {}),
      ...(onlyNewArrivals ? { isNewArrival: true } : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      skuPrefix: true,
      description: true,
      vendorTag: true,
      hsnCode: true,
      gstRate: true,
      specsJson: true,
      imagesJson: true,
      isNewArrival: true,
      isFeatured: true,
      rating: true,
      reviewCount: true,
      createdAt: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
      brand: {
        select: {
          name: true,
          slug: true,
        },
      },
      variants: {
        select: {
          id: true,
          productId: true,
          sku: true,
          optionName: true,
          optionValue: true,
          price: true,
          mrp: true,
          stockQty: true,
        },
        orderBy: { price: "asc" },
      },
    },
  });

  // Scope by deals or search keyword first so facets accurately reflect the collection/search scope
  const qLower = query.q.toLowerCase();
  const scopedProducts: RawProductRow[] = baseProducts.filter((p) => {
    if (onlyDeals && !p.variants.some((v) => v.mrp > v.price)) {
      return false;
    }
    if (!qLower) return true;

    const haystacks = [
      p.title,
      p.skuPrefix,
      p.vendorTag,
      p.hsnCode,
      p.description,
      p.specsJson,
      p.brand.name,
      p.category.name,
      ...p.variants.flatMap((v) => [v.sku, v.optionValue]),
    ];

    // Also match normalized alphanumeric search (e.g., DIN6499B matches "DIN 6499B")
    const qNormalized = qLower.replace(/[\s-]+/g, "");
    return haystacks.some((text) => {
      const lower = text.toLowerCase();
      if (lower.includes(qLower)) return true;
      return lower.replace(/[\s-]+/g, "").includes(qNormalized);
    });
  });

  // Compute dynamic facets from scopedProducts
  const subCounts = new Map<string, { label: string; count: number }>();
  const brandCounts = new Map<string, { label: string; count: number }>();
  const specValueCounts = new Map<string, Map<string, number>>();
  let minBound = Number.POSITIVE_INFINITY;
  let maxBound = 0;

  for (const product of scopedProducts) {
    const subKey = product.category.slug;
    const prevSub = subCounts.get(subKey);
    subCounts.set(subKey, {
      label: product.category.name,
      count: (prevSub?.count ?? 0) + 1,
    });

    const brandKey = product.brand.slug;
    const prevBrand = brandCounts.get(brandKey);
    brandCounts.set(brandKey, {
      label: product.brand.name,
      count: (prevBrand?.count ?? 0) + 1,
    });

    const pMin = getMinPrice(product);
    if (pMin < minBound) minBound = pMin;
    if (pMin > maxBound) maxBound = pMin;

    const specsObj = safeJsonParse<Record<string, string>>(product.specsJson, {});
    for (const [specKey, specVal] of Object.entries(specsObj)) {
      const trimmedVal = String(specVal).trim();
      if (!trimmedVal) continue;
      if (!specValueCounts.has(specKey)) {
        specValueCounts.set(specKey, new Map());
      }
      const valMap = specValueCounts.get(specKey)!;
      valMap.set(trimmedVal, (valMap.get(trimmedVal) ?? 0) + 1);
    }
  }

  const subCategoryFacets: FacetItem[] = Array.from(subCounts.entries())
    .map(([value, meta]) => ({ value, label: meta.label, count: meta.count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const brandFacets: FacetItem[] = Array.from(brandCounts.entries())
    .map(([value, meta]) => ({ value, label: meta.label, count: meta.count }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const specFacets: SpecFacetGroup[] = Array.from(specValueCounts.entries())
    .map(([key, valMap]) => {
      const optionsList: FacetItem[] = Array.from(valMap.entries())
        .map(([val, count]) => ({ value: val, label: val, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
      return {
        key,
        options: optionsList,
        totalMatches: optionsList.reduce((sum, item) => sum + item.count, 0),
        priority: PRIORITY_SPEC_KEYS.indexOf(key),
      };
    })
    .filter((group) => group.options.length > 0 && group.options.length <= 12)
    .sort((a, b) => {
      const aPrio = a.priority === -1 ? 999 : a.priority;
      const bPrio = b.priority === -1 ? 999 : b.priority;
      if (aPrio !== bPrio) return aPrio - bPrio;
      return b.totalMatches - a.totalMatches;
    })
    .slice(0, 5)
    .map(({ key, options: opts }) => ({ key, options: opts }));

  // Apply interactive user filters
  const filtered = scopedProducts.filter((product) => {
    if (query.subs.length > 0 && !query.subs.includes(product.category.slug)) {
      return false;
    }
    if (query.brands.length > 0 && !query.brands.includes(product.brand.slug)) {
      return false;
    }
    if (query.inStock && !hasStock(product)) {
      return false;
    }
    const price = getMinPrice(product);
    if (query.minPrice !== undefined && price < query.minPrice) {
      return false;
    }
    if (query.maxPrice !== undefined && price > query.maxPrice) {
      return false;
    }
    if (query.specs.length > 0) {
      const specsObj = safeJsonParse<Record<string, string>>(
        product.specsJson,
        {}
      );
      const specsByKey = new Map<string, Set<string>>();
      for (const specFilter of query.specs) {
        if (!specsByKey.has(specFilter.key)) {
          specsByKey.set(specFilter.key, new Set());
        }
        specsByKey.get(specFilter.key)!.add(specFilter.value);
      }
      for (const [reqKey, allowedValues] of specsByKey.entries()) {
        const productVal = specsObj[reqKey]?.trim();
        if (!productVal || !allowedValues.has(productVal)) {
          return false;
        }
      }
    }
    return true;
  });

  // Sort filtered results
  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case "price-asc":
        return getMinPrice(a) - getMinPrice(b);
      case "price-desc":
        return getMinPrice(b) - getMinPrice(a);
      case "newest":
        if (a.isNewArrival !== b.isNewArrival) {
          return a.isNewArrival ? -1 : 1;
        }
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "rating":
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      case "featured":
      default:
        if (a.isFeatured !== b.isFeatured) {
          return a.isFeatured ? -1 : 1;
        }
        return a.createdAt.getTime() - b.createdAt.getTime();
    }
  });

  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(query.page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginated: ProductCardData[] = sorted
    .slice(startIdx, startIdx + pageSize)
    .map((item) => ({
      id: item.id,
      title: item.title,
      slug: item.slug,
      skuPrefix: item.skuPrefix,
      vendorTag: item.vendorTag,
      hsnCode: item.hsnCode,
      gstRate: item.gstRate,
      imagesJson: item.imagesJson,
      isNewArrival: item.isNewArrival,
      isFeatured: item.isFeatured,
      rating: item.rating,
      reviewCount: item.reviewCount,
      category: item.category,
      brand: item.brand,
      variants: item.variants,
    }));

  return {
    products: paginated,
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
    subCategoryFacets,
    brandFacets,
    specFacets,
    priceBounds: {
      min: Number.isFinite(minBound) ? Math.floor(minBound) : 0,
      max: maxBound > 0 ? Math.ceil(maxBound) : 10000,
    },
    appliedFilters: { ...query, page: safePage },
  };
}
