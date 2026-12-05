"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  LogOut,
  KeyRound,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AdminLoginClientProps {
  redirectTo: string;
  nonAdminNotice?: string | null;
}

export function AdminLoginClient({
  redirectTo,
  nonAdminNotice = null,
}: AdminLoginClientProps) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          portal: "ADMIN",
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        user?: { role?: string };
      };

      if (!res.ok) {
        setError(data.error ?? "Invalid administrator credentials.");
        return;
      }

      if (data.user?.role !== "ADMIN") {
        setError(
          "This account does not have Administrator privileges. Please sign in at the Customer Login page."
        );
        return;
      }

      router.push(redirectTo.startsWith("/admin") ? redirectTo : "/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in to Admin Portal.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutCurrent = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#09192A] px-3 py-8 sm:px-4">
      <div className="mx-auto w-full max-w-md space-y-5">
        {/* Admin Brand Header */}
        <div className="flex flex-col items-center text-center text-white">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#F59E0B] font-mono text-sm font-extrabold text-[#111827] shadow-md">
              LC
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-white">
                  LIKESTORE CUTTERS
                </span>
                <Badge className="border-white/20 bg-white/15 text-[10px] font-bold text-[#F59E0B]">
                  ADMIN
                </Badge>
              </div>
              <p className="text-[11px] text-slate-300">
                Operations Console Authentication
              </p>
            </div>
          </Link>
        </div>

        <Card className="border-[#1E3A5F] shadow-2xl">
          <CardHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB] pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-[#111827]">
              <ShieldCheck className="h-5 w-5 text-[#0F2942]" />
              Administrator Sign In
            </CardTitle>
            <p className="text-xs text-[#6B7280]">
              Restricted portal for inventory, GST orders, CSV import, and B2B
              RFQ management.
            </p>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            {nonAdminNotice && (
              <div className="space-y-2 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-3.5 py-2.5 text-xs text-[#92400E]">
                <p className="font-medium">{nonAdminNotice}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={signingOut}
                  onClick={() => void handleSignOutCurrent()}
                  className="h-7 border-[#92400E]/30 bg-white px-2.5 text-[11px] text-[#92400E] hover:bg-[#FFFBEB]"
                >
                  <LogOut className="h-3 w-3" />
                  {signingOut ? "Signing out..." : "Sign out current session"}
                </Button>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => void handleAdminSignIn(e)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="adminEmail">Administrator Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                  <Input
                    id="adminEmail"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@jaibrosclone.com"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adminPassword">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                  <Input
                    id="adminPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-[#374151]">
                  <KeyRound className="h-3.5 w-3.5 text-[#0F2942]" />
                  Demo Admin Credentials
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@jaibrosclone.com");
                    setPassword("Admin@123");
                    setError(null);
                  }}
                  className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 font-mono font-semibold text-[#0F2942] hover:border-[#0F2942] cursor-pointer"
                >
                  Fill Demo Admin
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-[#0F2942] text-white hover:bg-[#16324F]"
              >
                <Lock className="h-4 w-4" />
                {loading ? "Authenticating..." : "Sign In to Admin Portal"}
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3 text-xs">
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-medium text-[#4B5563] hover:text-[#111827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Storefront
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:underline"
              >
                Customer Login
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
