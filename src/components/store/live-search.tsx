"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";

interface SearchResultItem {
  id: string;
  title: string;
  slug: string;
  skuPrefix: string;
  vendorTag: string;
  brandName: string;
  categoryName: string;
  thumbnail: string;
  minPrice: number;
  inStock: boolean;
  primarySku: string;
  matchedSkus: string[];
}

interface LiveSearchProps {
  initialQuery?: string;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);

  return (
    <>
      {before}
      <mark className="rounded bg-[#FEF3C7] px-0.5 font-bold text-[#92400E]">
        {match}
      </mark>
      {after}
    </>
  );
}

export function LiveSearch({ initialQuery = "" }: LiveSearchProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { results?: SearchResultItem[] };
          setResults(data.results ?? []);
          setIsOpen(true);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsOpen(false);
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  const handleReset = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    if (initialQuery) {
      router.push("/search");
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="flex w-full items-center gap-1.5">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-2.5 sm:left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (nextVal.trim().length >= 2) {
                setIsOpen(true);
              } else {
                setResults([]);
                setIsLoading(false);
                setIsOpen(false);
              }
            }}
            onFocus={() => {
              if (results.length > 0 && query.trim().length >= 2) {
                setIsOpen(true);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsOpen(false);
              }
            }}
            placeholder="Search SKU, 11IR, ER32, BT40, Insize..."
            aria-label="Search CNC tools by SKU, title, brand, or category"
            className="h-9 sm:h-10 border-[#D1D5DB] bg-white pl-8 sm:pl-9 pr-12 sm:pr-16 text-xs sm:text-sm [&::-webkit-search-cancel-button]:hidden"
          />

          <div className="absolute right-2 sm:right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-[#0F2942]" />
            )}
            {query.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full p-1 text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
                aria-label="Reset search"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <Button
          type="submit"
          aria-label="Submit search"
          className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm shrink-0"
        >
          Search
        </Button>
      </form>

      {/* Instant Autocomplete Dropdown */}
      {isOpen && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-md border border-[#E5E7EB] bg-white shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F9FAFB] px-3 sm:px-3.5 py-2 text-[11px] font-semibold text-[#4B5563]">
            <span className="truncate">
              {isLoading
                ? "Searching industrial catalog..."
                : `${results.length} matching SKU / tool results`}
            </span>
            <Link
              href={`/search?q=${encodeURIComponent(query.trim())}`}
              onClick={() => setIsOpen(false)}
              className="inline-flex shrink-0 items-center gap-1 text-[#0F2942] hover:underline"
            >
              View all
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {!isLoading && results.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-[#6B7280]">
              No tools found matching &ldquo;{query.trim()}&rdquo;. Try SKU codes
              like <span className="font-mono font-semibold">TBK-11IR</span> or{" "}
              <span className="font-mono font-semibold">MT-ER32</span>.
            </div>
          ) : (
            <ul className="max-h-[55dvh] sm:max-h-96 divide-y divide-[#F3F4F6] overflow-y-auto">
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#F9FAFB]"
                  >
                    <div className="h-12 w-12 shrink-0 rounded border border-[#E5E7EB] bg-white p-1">
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        width={48}
                        height={48}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#111827]">
                        <HighlightMatch text={item.title} query={query} />
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                        <span>{item.brandName}</span>
                        <span>·</span>
                        <span>{item.categoryName}</span>
                        <span>·</span>
                        <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[10px] text-[#111827]">
                          SKU:{" "}
                          <HighlightMatch
                            text={item.primarySku}
                            query={query}
                          />
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-bold text-[#111827]">
                        {formatINR(item.minPrice)}
                      </p>
                      <p
                        className={`text-[10px] font-semibold ${
                          item.inStock ? "text-[#065F46]" : "text-[#991B1B]"
                        }`}
                      >
                        {item.inStock ? "In Stock" : "Sold out"}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
