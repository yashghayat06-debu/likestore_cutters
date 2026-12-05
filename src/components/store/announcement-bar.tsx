"use client";

import { useState } from "react";
import { Check, Copy, Tag } from "lucide-react";

export function TopAnnouncementBar() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("FIRST100");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full bg-[#09192A] text-white border-b border-white/10 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-center text-[10px] sm:text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-100">
          <Tag className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
          Get Rs.100 Flat Discount on your First order. Use code:
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 rounded border border-[#F59E0B]/60 bg-[#0F2942] px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#F59E0B] transition-colors hover:bg-[#16324F] cursor-pointer"
          title="Click to copy coupon code FIRST100"
        >
          <span>FIRST100</span>
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#10B981]" />
              <span className="font-sans text-[10px] font-semibold text-[#10B981]">
                Copied
              </span>
            </>
          ) : (
            <Copy className="h-3 w-3 opacity-80" />
          )}
        </button>
      </div>
    </div>
  );
}
