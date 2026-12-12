"use client";

import { useState } from "react";
import { Check, Copy, Tag } from "lucide-react";

interface AnnouncementBarProps {
  text?: string;
  code?: string;
}

export function TopAnnouncementBar({
  text = "Get Rs.100 Flat Discount on your First order. Use code:",
  code = "FIRST100",
}: AnnouncementBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full bg-[#FFD400] text-[#111827] border-b border-[#EAB308]/40 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-center text-[11px] sm:text-xs font-bold">
        <span className="inline-flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 shrink-0" />
          <span>{text}</span>
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1 rounded-full border border-[#111827]/25 bg-white/85 px-2.5 py-0.5 font-mono text-[11px] font-extrabold tracking-wider text-[#111827] transition-colors hover:bg-white cursor-pointer"
          title={`Click to copy coupon code ${code}`}
        >
          <span>{code}</span>
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#065F46]" />
              <span className="font-sans text-[10px] font-bold text-[#065F46]">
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
