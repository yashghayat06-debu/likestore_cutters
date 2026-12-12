import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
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
    <section className="mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8 border-t border-[#F3F4F6]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black tracking-tight text-[#111827] sm:text-xl">
            {title}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#6B7280]">{subtitle}</p>
        </div>

        <Link
          href={viewAllHref}
          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FFD400] px-4 py-2 text-xs font-extrabold text-[#111827] shadow-2xs transition-colors hover:bg-[#F2C600]"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Square Yellow-Tinted Subcategory Cards matching jaibros.com */}
      {subcategories.length > 0 && (
        <div className="mb-5 flex gap-3 overflow-x-auto pb-1.5 no-scrollbar">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/collections/${sub.slug}`}
              className="group flex w-28 sm:w-32 shrink-0 flex-col items-center rounded-lg border border-[#F3E8A6] bg-[#FFFDF2] p-2.5 text-center transition-all hover:border-[#FFD400] hover:bg-[#FFF9DB] hover:shadow-xs"
            >
              <div className="mb-2 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-md bg-white p-1.5 border border-[#F3F4F6]">
                <Image
                  src={sub.imageUrl}
                  alt={sub.name}
                  width={72}
                  height={72}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <span className="line-clamp-2 text-[11px] font-bold text-[#111827]">
                {sub.name}
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Product Shelf Grid */}
      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAFB] px-4 py-8 text-center">
          <Wrench className="mx-auto mb-2 h-6 w-6 text-[#9CA3AF]" />
          <p className="text-xs font-semibold text-[#111827]">
            No products listed in this section yet
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
