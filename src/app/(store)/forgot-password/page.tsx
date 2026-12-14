"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSubmittedMsg(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error ?? "Unable to request password reset.");
      } else {
        setSubmittedMsg(
          json.message ??
            "If an account exists for that email, a password reset link has been sent."
        );
      }
    } catch {
      setError("Network error requesting password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAF6E8]/40 py-12">
      <div className="mx-auto max-w-md px-4 space-y-4">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-[#D97706]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <h1 className="text-xl font-extrabold leading-snug tracking-tight text-[#111827]">
              Reset Your Password
            </h1>
            <p className="text-xs text-[#6B7280]">
              Enter your registered Likestore Cutters email address to receive a
              secure reset link (valid for 30 minutes).
            </p>
          </CardHeader>
          <CardContent className="pt-5">
            {submittedMsg ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-xs text-[#065F46]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submittedMsg}</span>
                </div>
                <Button variant="dark" className="w-full" asChild>
                  <Link href="/login">Return to Sign In</Link>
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
                  <Label htmlFor="resetEmail">Registered Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                    <Input
                      id="resetEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@workshop.in"
                      className="pl-9"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="h-10 w-full">
                  {loading ? "Sending Reset Link..." : "Send Reset Link"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
