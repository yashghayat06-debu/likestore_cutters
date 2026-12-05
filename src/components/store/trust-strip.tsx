import { FileCheck2, RotateCcw, BadgeIndianRupee, Award } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: FileCheck2,
    title: "GST Input Credit",
    description:
      "Get GST invoice and save up to 18% on your purchases",
  },
  {
    icon: RotateCcw,
    title: "7-Day Return",
    description:
      "Return defective products within 7 days for 100% refund",
  },
  {
    icon: BadgeIndianRupee,
    title: "Lowest Prices",
    description: "Direct industrial factory-grade pricing",
  },
  {
    icon: Award,
    title: "Highest Quality",
    description: "Precision-tested CNC tooling & authentic brands",
  },
];

export function TrustStrip() {
  return (
    <section
      className="border-t border-[#E5E7EB] bg-[#F9FAFB] print:hidden"
      aria-label="Industrial Buyer Guarantees"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2.5 px-3 py-5 sm:gap-4 sm:px-4 sm:py-8 lg:grid-cols-4">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5 rounded-md border border-[#E5E7EB] bg-white p-3 sm:p-4"
            >
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-md bg-[#0F2942] text-[#F59E0B]">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-[11px] sm:text-xs leading-relaxed text-[#4B5563]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
