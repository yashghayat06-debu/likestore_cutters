import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import {
  CouponsManagerClient,
  type AdminCouponRow,
} from "@/components/admin/coupons-manager-client";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await requireAdminPage("/admin/coupons");

  const coupons = await prisma.coupon.findMany({
    orderBy: { code: "asc" },
  });

  const serialized: AdminCouponRow[] = coupons.map((c) => ({
    id: c.id,
    code: c.code,
    discountType: c.discountType,
    value: c.value,
    minOrderValue: c.minOrderValue,
    isFirstOrderOnly: c.isFirstOrderOnly,
    isActive: c.isActive,
  }));

  return <CouponsManagerClient initialCoupons={serialized} />;
}
