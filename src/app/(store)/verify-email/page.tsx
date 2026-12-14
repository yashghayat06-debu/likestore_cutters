"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");
  const [message, setMessage] = useState("Verifying your email address...");

  const effectiveStatus = !token ? "err" : status;
  const effectiveMessage = !token
    ? "Verification token is missing or invalid."
    : message;

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const json = (await res.json()) as {
          verified?: boolean;
          error?: string;
          message?: string;
        };
        if (cancelled) return;
        if (!res.ok || !json.verified) {
          setStatus("err");
          setMessage(json.error ?? "Verification link is invalid or expired.");
        } else {
          setStatus("ok");
          setMessage(json.message ?? "Your email address is now verified.");
        }
      } catch {
        if (!cancelled) {
          setStatus("err");
          setMessage("Network error verifying email address.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Card>
      <CardHeader className="border-b border-[#E5E7EB]">
        <h1 className="text-xl font-extrabold leading-snug tracking-tight text-[#111827]">
          Email Verification
        </h1>
      </CardHeader>
      <CardContent className="space-y-4 pt-6 text-center">
        {effectiveStatus === "loading" && (
          <div className="flex flex-col items-center gap-3 py-4 text-xs text-[#6B7280]">
            <Loader2 className="h-8 w-8 animate-spin text-[#D97706]" />
            <p>{effectiveMessage}</p>
          </div>
        )}
        {effectiveStatus === "ok" && (
          <div className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-[#065F46]">{effectiveMessage}</p>
            <Button className="w-full" asChild>
              <Link href="/account">Continue to My Account</Link>
            </Button>
          </div>
        )}
        {effectiveStatus === "err" && (
          <div className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
              <AlertCircle className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-[#991B1B]">{effectiveMessage}</p>
            <Button variant="dark" className="w-full" asChild>
              <Link href="/account">Request New Link in Account</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="bg-[#FAF6E8]/40 py-12">
      <div className="mx-auto max-w-md px-4">
        <Suspense
          fallback={
            <Card>
              <CardContent className="py-10 text-center text-xs text-[#6B7280]">
                Verifying...
              </CardContent>
            </Card>
          }
        >
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
