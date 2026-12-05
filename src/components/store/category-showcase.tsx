import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import type { CategoryChildNode, ProductCardData } from "@/types/catalog";

interface CategoryShowcaseProps {
  title: string;
  subtitle: string;
  viewAllHref: string;
  subcategories?: CategoryChildNode[];
  products: ProductCardData[];
}

export function CategoryShowcase({
  title,
  subtitle,
  viewAllHref,
  subcategories = [],
  products,
}: CategoryShowcaseProps) {
  return (
    <section className="mx-auto max-w-7xl px-3 sm:px-4 py-5 sm:py-7">
      <div className="mb-3.5 sm:mb-4 flex flex-wrap items-end justify-between gap-2.5 sm:gap-3 border-b border-[#E5E7EB] pb-3">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-xl">
            {title}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#6B7280]">{subtitle}</p>
        </div>

        <Link
          href={viewAllHref}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0F2942] hover:bg-[#F9FAFB]"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Quick Subcategory Image Pills */}
      {subcategories.length > 0 && (
        <div className="mb-4 sm:mb-5 flex gap-2 sm:gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/categories/${sub.slug}`}
              className="group flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] py-1 pl-1.5 pr-3 sm:pr-3.5 text-[11px] sm:text-xs font-semibold text-[#111827] transition-all hover:border-[#0F2942] hover:bg-white hover:shadow-xs"
            >
              <div className="h-6 w-6 sm:h-7 sm:w-7 overflow-hidden rounded-full border border-[#E5E7EB] bg-white p-0.5">
                <Image
                  src={sub.imageUrl}
                  alt={sub.name}
                  width={28}
                  height={28}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="group-hover:text-[#0F2942]">{sub.name}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Product Shelf Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
