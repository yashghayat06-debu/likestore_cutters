import { cache } from "react";
import { ciContains, prisma } from "@/lib/prisma";
import type {
  BrandSummary,
  CategoryTreeNode,
  ProductCardData,
} from "@/types/catalog";

const productCardSelect = {
  id: true,
  title: true,
  slug: true,
  skuPrefix: true,
  vendorTag: true,
  hsnCode: true,
  gstRate: true,
  imagesJson: true,
  documentsJson: true,
  isNewArrival: true,
  isFeatured: true,
  rating: true,
  reviewCount: true,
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
    orderBy: { price: "asc" as const },
  },
};

export async function getMegaMenuCategories(): Promise<CategoryTreeNode[]> {
  return prisma.category.findMany({
    where: { parentId: null },
    orderBy: { displayOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      imageUrl: true,
      displayOrder: true,
      children: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          imageUrl: true,
          displayOrder: true,
        },
      },
    },
  });
}

export async function getCatalogProducts(
  searchQuery?: string
): Promise<ProductCardData[]> {
  const q = searchQuery?.trim();
  return prisma.product.findMany({
        where: q
          ? {
              OR: [
                { title: ciContains(q) },
                { skuPrefix: ciContains(q) },
                { vendorTag: ciContains(q) },
                { hsnCode: ciContains(q) },
                { brand: { name: ciContains(q) } },
                { category: { name: ciContains(q) } },
                {
                  variants: {
                    some: {
                      OR: [
                        { sku: ciContains(q) },
                        { optionValue: ciContains(q) },
                      ],
                    },
                  },
                },
              ],
            }
          : undefined,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    select: productCardSelect,
  });
}

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      parent: true,
      children: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });
});

export async function getCategoryWithProducts(slug: string) {
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return null;
  }

  const categoryIds = [category.id, ...category.children.map((c) => c.id)];

  const products = await prisma.product.findMany({
    where: { categoryId: { in: categoryIds } },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    select: productCardSelect,
  });

  return { category, products };
}

export async function getNewArrivalsProducts(): Promise<ProductCardData[]> {
  return prisma.product.findMany({
    where: {
      OR: [{ isNewArrival: true }, { isFeatured: true }],
    },
    orderBy: [{ isNewArrival: "desc" }, { isFeatured: "desc" }, { createdAt: "asc" }],
    select: productCardSelect,
  });
}

export const getBrandBySlug = cache(async (brandSlug: string) => {
  return prisma.brand.findUnique({
    where: { slug: brandSlug },
  });
});

export async function getBrandWithProducts(brandSlug: string) {
  const brand = await getBrandBySlug(brandSlug);
  if (!brand) {
    return null;
  }
  const products = await prisma.product.findMany({
    where: { brandId: brand.id },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    select: productCardSelect,
  });
  return { brand, products };
}

export const getProductBySlug = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: {
        include: {
          parent: true,
        },
      },
      variants: {
        orderBy: { price: "asc" },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
});

export async function getAllBrands(): Promise<BrandSummary[]> {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
  });
}

export async function getRelatedProducts(
  excludeProductId: string,
  categoryId: string,
  parentCategoryId: string | null
): Promise<ProductCardData[]> {
  const siblingCategories = parentCategoryId
    ? await prisma.category.findMany({
        where: { parentId: parentCategoryId },
        select: { id: true },
      })
    : [];

  const categoryIds = Array.from(
    new Set([categoryId, ...siblingCategories.map((c) => c.id)])
  );

  const sameDept = await prisma.product.findMany({
    where: {
      id: { not: excludeProductId },
      categoryId: { in: categoryIds },
    },
    take: 8,
    orderBy: [{ isFeatured: "desc" }, { reviewCount: "desc" }],
    select: productCardSelect,
  });

  if (sameDept.length >= 4) {
    return sameDept;
  }

  const fallback = await prisma.product.findMany({
    where: {
      id: { notIn: [excludeProductId, ...sameDept.map((p) => p.id)] },
    },
    take: 8 - sameDept.length,
    orderBy: [{ isFeatured: "desc" }, { reviewCount: "desc" }],
    select: productCardSelect,
  });

  return [...sameDept, ...fallback];
}
