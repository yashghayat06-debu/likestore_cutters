"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminLoginClientProps {
  redirectTo: string;
  nonAdminNotice?: string | null;
}

export function AdminLoginClient({
  redirectTo,
  nonAdminNotice,
}: AdminLoginClientProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          portal: "ADMIN",
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Administrator authentication failed.");
        setLoading(false);
        return;
      }

      window.location.href = redirectTo;
    } catch {
      setError("Network error while verifying administrator credentials.");
      setLoading(false);
    }
  };

  const handleClearCustomerAndStay = async () => {
    setSwitching(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#111827] px-4 py-10">
      <div className="mb-6 text-center space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD400]/40 bg-[#FFD400]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FFD400]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Likedesign Cutters Restricted Operations
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          Likedesign Cutters Admin Portal
        </h1>
        <p className="text-xs text-[#9CA3AF]">
          Catalog, inventory, GST order dispatch, refunds &amp; banner
          governance
        </p>
      </div>

      <div className="w-full max-w-md space-y-4">
        {nonAdminNotice && (
          <div className="rounded-lg border border-[#F59E0B] bg-[#FEF3C7] p-3.5 text-xs text-[#92400E] space-y-2.5">
            <div className="flex items-start gap-2 font-medium">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{nonAdminNotice}</span>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={switching}
                onClick={handleClearCustomerAndStay}
                className="bg-white"
              >
                {switching ? "Signing out..." : "Sign Out Customer Account"}
              </Button>
              <Button type="button" size="sm" variant="dark" asChild>
                <Link href="/account">Customer Dashboard</Link>
              </Button>
            </div>
          </div>
        )}

        <Card className="border-[#374151] shadow-2xl">
          <CardHeader className="border-b border-[#E5E7EB] bg-[#FAF6E8]/70 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg font-extrabold text-[#111827]">
              <ShieldCheck className="h-5 w-5 text-[#D97706]" />
              Administrator Sign In
            </CardTitle>
            <p className="text-xs text-[#6B7280]">
              Sign in with your authorized Admin email address or mobile
              number. Role enforcement is verified server-side.
            </p>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            {error && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1.5">
                <Label htmlFor="admId">
                  Authorized Email or Mobile Number
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                  <Input
                    id="admId"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@company.in or 10-digit mobile"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admPassword">Administrator Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                  <Input
                    id="admPassword"
                    type={showPw ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="pl-9 pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label="Toggle admin password visibility"
                    className="absolute right-2.5 top-2.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    {showPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-10 w-full text-xs font-bold"
              >
                {loading
                  ? "Verifying ADMIN Privileges..."
                  : "Enter Admin Operations Portal"}
              </Button>
            </form>

            <div className="border-t border-[#E5E7EB] pt-3 text-center text-[11px] text-[#6B7280]">
              Admin accounts are provisioned via server-side setup only.{" "}
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-[#111827] hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to Storefront
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
