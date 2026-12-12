import { FileCheck2, RotateCcw, BadgeIndianRupee, Award } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: FileCheck2,
    title: "GST Input Credit",
    description: "Get 18% GST tax invoice and claim input credit on every order",
  },
  {
    icon: RotateCcw,
    title: "7-Day Return",
    description: "Return defective tools within 7 days for 100% refund",
  },
  {
    icon: BadgeIndianRupee,
    title: "Lowest Prices",
    description: "Direct industrial factory-grade wholesale & retail pricing",
  },
  {
    icon: Award,
    title: "Highest Quality",
    description: "Precision-tested CNC tooling & 100% authentic brands",
  },
];

export function TrustStrip() {
  return (
    <section
      className="border-t border-[#E5E7EB] bg-[#FAF6E8] print:hidden"
      aria-label="Industrial Buyer Guarantees"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-3 py-6 sm:gap-4 sm:px-4 sm:py-8 lg:grid-cols-4">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col sm:flex-row items-start gap-3 rounded-lg border border-[#E5E7EB] bg-white p-3.5 sm:p-4 shadow-2xs"
            >
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFD400] text-[#111827]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#111827]">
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
