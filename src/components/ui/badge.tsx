import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold tracking-tight border transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#0F2942] text-white",
        secondary: "border-[#E5E7EB] bg-[#F3F4F6] text-[#374151]",
        newArrival: "border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]",
        soldOut: "border-[#EF4444]/40 bg-[#FEE2E2] text-[#991B1B]",
        inStock: "border-[#10B981]/30 bg-[#ECFDF5] text-[#065F46]",
        outline: "border-[#E5E7EB] bg-white text-[#111827]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
