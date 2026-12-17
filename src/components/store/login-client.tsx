"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LoginClientProps {
  redirectTo: string;
  adminNotice?: string | null;
}

export function LoginClient({
  redirectTo,
  adminNotice,
}: LoginClientProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  // Email/Mobile + Password Login state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Mobile OTP state
  const [showOtpPanel, setShowOtpPanel] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpInfo, setOtpInfo] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Registration state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [regCompany, setRegCompany] = useState("");
  const [regGstin, setRegGstin] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminSwitchBusy, setAdminSwitchBusy] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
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
          portal: "CUSTOMER",
        }),
      });
      const json = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(json.error ?? "Invalid email/mobile or password");
        setLoading(false);
        return;
      }

      window.location.href = redirectTo;
    } catch {
      setError("Network error signing in. Please try again.");
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOtpInfo(null);
    setDevOtpHint(null);

    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        devOtpPreview?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to send OTP");
        setLoading(false);
        return;
      }

      setOtpSent(true);
      setOtpInfo(json.message ?? "6-digit OTP generated.");
      if (json.devOtpPreview) {
        setDevOtpHint(json.devOtpPreview);
      }
      setLoading(false);
    } catch {
      setError("Unable to send OTP right now.");
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone, code: otpCode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Invalid or expired OTP");
        setLoading(false);
        return;
      }

      window.location.href = redirectTo;
    } catch {
      setError("Network error verifying OTP.");
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (regPassword !== regConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          password: regPassword,
          confirmPassword: regConfirmPassword,
          companyName: regCompany.trim() || undefined,
          gstin: regGstin.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Registration failed");
        setLoading(false);
        return;
      }

      window.location.href = redirectTo;
    } catch {
      setError("Network error creating account.");
      setLoading(false);
    }
  };

  const handleSignOutAdminForCustomer = async () => {
    setAdminSwitchBusy(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  };

  return (
    <div className="bg-[#FAF6E8]/40 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4">
        {adminNotice && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] px-4 py-3 text-xs text-[#92400E]">
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{adminNotice}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="dark" asChild>
                <Link href="/admin">Open Admin Dashboard</Link>
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={adminSwitchBusy}
                onClick={handleSignOutAdminForCustomer}
              >
                {adminSwitchBusy ? "Signing out..." : "Switch Account"}
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Side Benefits */}
          <div className="space-y-5 lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD400] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#111827]">
              <UserCheck className="h-3.5 w-3.5" />
              Likedesign Cutters Customer Account
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Manage Orders, GSTIN Billing &amp; Saved Tooling Addresses
            </h1>

            <p className="text-sm leading-relaxed text-[#4B5563]">
              Sign in with your email, mobile number, or 6-digit SMS OTP to
              track dispatch AWBs, download GST Tax Invoices, save favorite
              cutters to your wishlist, and reorder CNC consumables in one
              click.
            </p>

            <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs text-[#374151]">
              <p className="flex items-center gap-2 font-bold text-[#111827]">
                <Building2 className="h-4 w-4 text-[#D97706]" />
                B2B Workshop &amp; Procurement Advantages
              </p>
              <ul className="list-disc space-y-1.5 pl-4 text-[#4B5563]">
                <li>
                  Store company name &amp; 15-character GSTIN for 18% Input Tax
                  Credit invoicing
                </li>
                <li>Save multiple factory gate &amp; toolroom addresses</li>
                <li>One-click reorder from prior purchases &amp; wishlists</li>
                <li>Track AWB courier status across India</li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-xs text-[#4B5563]">
              <span className="font-semibold text-[#111827]">
                Likedesign Cutters Staff?{" "}
              </span>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1 font-bold text-[#111827] underline hover:text-[#D97706]"
              >
                Go to Admin Operations Portal
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Right Auth Tabs */}
          <div className="lg:col-span-7">
            <Card className="border-[#E5E7EB] shadow-sm">
              <CardHeader className="border-b border-[#E5E7EB] bg-white pb-4">
                <CardTitle className="text-lg font-extrabold text-[#111827]">
                  {activeTab === "login"
                    ? "Sign In to Likedesign Cutters"
                    : "Create Customer / B2B Account"}
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-5">
                <Tabs
                  value={activeTab}
                  onValueChange={(v) => {
                    setActiveTab(v as "login" | "register");
                    setError(null);
                  }}
                >
                  <TabsList className="mb-5 grid w-full grid-cols-2">
                    <TabsTrigger value="login">Sign In</TabsTrigger>
                    <TabsTrigger value="register">Create Account</TabsTrigger>
                  </TabsList>

                  {error && (
                    <div className="mb-4 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                      {error}
                    </div>
                  )}

                  {/* Sign In Tab */}
                  <TabsContent value="login" className="space-y-5">
                    <form onSubmit={handlePasswordLogin} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="loginIdentifier">
                          Email Address or Mobile Number
                        </Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                          <Input
                            id="loginIdentifier"
                            type="text"
                            required
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="name@company.in or 9811000001"
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="loginPassword">Password</Label>
                          <Link
                            href="/forgot-password"
                            className="text-xs font-semibold text-[#D97706] hover:underline"
                          >
                            Forgot password?
                          </Link>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                          <Input
                            id="loginPassword"
                            type={showLoginPw ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="pl-9 pr-9"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPw((v) => !v)}
                            aria-label="Toggle password visibility"
                            className="absolute right-2.5 top-2.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                          >
                            {showLoginPw ? (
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
                        className="h-11 w-full text-sm font-bold"
                      >
                        {loading ? "Signing in..." : "Sign In"}
                      </Button>
                    </form>

                    {/* Mobile OTP Collapsible Flow */}
                    <div className="border-t border-[#E5E7EB] pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowOtpPanel((v) => !v);
                          setError(null);
                        }}
                        className="flex w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#FAF6E8]/70 px-3.5 py-2.5 text-xs font-bold text-[#111827] hover:border-[#FFD400] cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4 text-[#D97706]" />
                          Prefer Passwordless Mobile OTP Sign In?
                        </span>
                        <span className="text-[#D97706]">
                          {showOtpPanel ? "Hide" : "Use OTP →"}
                        </span>
                      </button>

                      {showOtpPanel && (
                        <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-3">
                          {!otpSent ? (
                            <form
                              onSubmit={handleRequestOtp}
                              className="space-y-3"
                            >
                              <div className="space-y-1">
                                <Label htmlFor="otpPhone">
                                  10-Digit Indian Mobile Number
                                </Label>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                                  <Input
                                    id="otpPhone"
                                    type="tel"
                                    required
                                    value={otpPhone}
                                    onChange={(e) => setOtpPhone(e.target.value)}
                                    placeholder="9811000001"
                                    className="bg-white pl-9"
                                  />
                                </div>
                              </div>
                              <Button
                                type="submit"
                                variant="dark"
                                size="sm"
                                disabled={loading}
                                className="w-full"
                              >
                                {loading ? "Requesting OTP..." : "Send 6-Digit OTP"}
                              </Button>
                            </form>
                          ) : (
                            <form
                              onSubmit={handleVerifyOtp}
                              className="space-y-3"
                            >
                              {otpInfo && (
                                <p className="text-xs font-medium text-[#065F46]">
                                  {otpInfo}
                                </p>
                              )}
                              {devOtpHint && (
                                <p className="rounded border border-[#F59E0B] bg-[#FEF3C7] px-2.5 py-1.5 font-mono text-xs font-bold text-[#92400E]">
                                  Local Dev OTP: {devOtpHint}
                                </p>
                              )}
                              <div className="space-y-1">
                                <Label htmlFor="otpCode">
                                  Enter 6-Digit OTP for +91-{otpPhone}
                                </Label>
                                <div className="relative">
                                  <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-[#6B7280]" />
                                  <Input
                                    id="otpCode"
                                    type="text"
                                    maxLength={6}
                                    required
                                    value={otpCode}
                                    onChange={(e) =>
                                      setOtpCode(e.target.value.replace(/\D/g, ""))
                                    }
                                    placeholder="6-digit OTP"
                                    className="bg-white pl-9 font-mono tracking-widest"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  type="submit"
                                  disabled={loading}
                                  className="flex-1"
                                  size="sm"
                                >
                                  {loading ? "Verifying..." : "Verify & Sign In"}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setOtpSent(false);
                                    setOtpCode("");
                                    setDevOtpHint(null);
                                  }}
                                >
                                  Change Mobile
                                </Button>
                              </div>
                            </form>
                          )}
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  {/* Registration Tab */}
                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-3.5">
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="space-y-1">
                          <Label htmlFor="regName">Full Name *</Label>
                          <Input
                            id="regName"
                            required
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="Rajesh Sharma"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="regPhone">Mobile Number *</Label>
                          <Input
                            id="regPhone"
                            type="tel"
                            required
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="9811000001"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="regEmail">Email Address *</Label>
                        <Input
                          id="regEmail"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="procurement@company.in"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="space-y-1">
                          <Label htmlFor="regPassword">Password (min 8 chars) *</Label>
                          <div className="relative">
                            <Input
                              id="regPassword"
                              type={showRegPw ? "text" : "password"}
                              required
                              minLength={8}
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                              placeholder="Min 8 characters"
                              className="pr-9"
                            />
                            <button
                              type="button"
                              onClick={() => setShowRegPw((v) => !v)}
                              aria-label="Toggle registration password visibility"
                              className="absolute right-2.5 top-2.5 text-[#6B7280] cursor-pointer"
                            >
                              {showRegPw ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label htmlFor="regConfirmPassword">
                            Confirm Password *
                          </Label>
                          <Input
                            id="regConfirmPassword"
                            type="password"
                            required
                            minLength={8}
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 rounded-lg border border-[#E5E7EB] bg-[#FAF6E8]/50 p-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <Label htmlFor="regCompany">
                            Company Name (Optional B2B)
                          </Label>
                          <Input
                            id="regCompany"
                            value={regCompany}
                            onChange={(e) => setRegCompany(e.target.value)}
                            placeholder="Precision CNC Works Pvt. Ltd."
                            className="bg-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="regGstin">
                            GSTIN (Optional 15-char)
                          </Label>
                          <Input
                            id="regGstin"
                            maxLength={15}
                            value={regGstin}
                            onChange={(e) =>
                              setRegGstin(e.target.value.toUpperCase())
                            }
                            placeholder="07AABCU9603R1ZM"
                            className="bg-white font-mono uppercase"
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="h-11 w-full text-sm font-bold"
                      >
                        {loading
                          ? "Creating Account..."
                          : "Create Customer Account"}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
