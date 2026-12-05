import { StoreHeader } from "@/components/store/store-header";
import { TrustStrip } from "@/components/store/trust-strip";
import { StoreFooter } from "@/components/store/store-footer";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { getAllBrands, getMegaMenuCategories } from "@/lib/catalog";
import { getSession } from "@/lib/auth";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, brands, session] = await Promise.all([
    getMegaMenuCategories(),
    getAllBrands(),
    getSession(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827] pb-16 lg:pb-0 print:pb-0">
      <StoreHeader
        categories={categories}
        brands={brands}
        userName={session?.name ?? null}
        userRole={session?.role ?? null}
      />
      <main className="flex-1">{children}</main>
      <TrustStrip />
      <StoreFooter />
      <MobileBottomNav userName={session?.name ?? null} />
    </div>
  );
}
