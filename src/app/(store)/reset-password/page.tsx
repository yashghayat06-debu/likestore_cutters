"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Reset token is missing from URL.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to update password.");
      } else {
        setDoneMsg(json.message ?? "Password updated successfully.");
      }
    } catch {
      setError("Network error updating password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="border-b border-[#E5E7EB]">
        <h1 className="text-xl font-extrabold leading-snug tracking-tight text-[#111827]">
          Set New Password
        </h1>
        <p className="text-xs text-[#6B7280]">
          Choose a strong password of at least 8 characters.
        </p>
      </CardHeader>
      <CardContent className="pt-5">
        {doneMsg ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-xs text-[#065F46]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{doneMsg}</span>
            </div>
            <Button className="w-full" asChild>
              <Link href="/login">Sign In with New Password</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="newPw">New Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                <Input
                  id="newPw"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmNewPw">Confirm New Password</Label>
              <Input
                id="confirmNewPw"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
              />
            </div>

            <Button type="submit" disabled={loading} className="h-10 w-full">
              {loading ? "Updating..." : "Update Password"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="bg-[#FAF6E8]/40 py-12">
      <div className="mx-auto max-w-md px-4">
        <Suspense
          fallback={
            <Card>
              <CardContent className="py-10 text-center text-xs text-[#6B7280]">
                Loading password reset form...
              </CardContent>
            </Card>
          }
        >
          <ResetPasswordInner />
        </Suspense>
      </div>
    </div>
  );
}
