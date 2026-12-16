"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StoreError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 rounded-full bg-[#FEF3C7] p-3 text-[#92400E]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h1 className="text-xl font-extrabold text-[#111827]">
        Unable to load storefront view
      </h1>
      <p className="mt-2 text-xs text-[#4B5563]">
        A temporary server or database error interrupted this request. Please retry
        or return to the product catalog.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} className="bg-[#0F2942] text-white hover:bg-[#16324F]">
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/collections/all">Browse Catalog</Link>
        </Button>
      </div>
    </div>
  );
}
