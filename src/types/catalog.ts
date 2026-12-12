export interface CategoryChildNode {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  displayOrder: number;
}

export interface CategoryTreeNode extends CategoryChildNode {
  children: CategoryChildNode[];
}

export interface BrandSummary {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  description: string | null;
}

export interface ProductVariantSummary {
  id: string;
  productId: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: number;
  mrp: number;
  stockQty: number;
}

export interface ProductDocument {
  name: string;
  url: string;
}

export interface ProductCardData {
  id: string;
  title: string;
  slug: string;
  skuPrefix: string;
  vendorTag: string;
  hsnCode: string;
  gstRate: number;
  imagesJson: string;
  documentsJson: string;
  isNewArrival: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  category: {
    name: string;
    slug: string;
  };
  brand: {
    name: string;
    slug: string;
  };
  variants: ProductVariantSummary[];
}

export interface ShippingAddressSnapshot {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}
