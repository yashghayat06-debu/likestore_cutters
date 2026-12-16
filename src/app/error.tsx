"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-xl font-extrabold text-[#111827]">
        Something went wrong
      </h1>
      <p className="mt-2 text-xs text-[#4B5563]">
        Please reload the page or return to the homepage. If this continues in
        deployment, verify DATABASE_URL and AUTH_SECRET environment variables.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-[#0F2942] px-4 py-2 font-semibold text-white hover:bg-[#16324F]"
        >
          Retry Page
        </button>
        <Link
          href="/"
          className="rounded-md border border-[#E5E7EB] bg-white px-4 py-2 font-semibold text-[#111827] hover:bg-[#F9FAFB]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
