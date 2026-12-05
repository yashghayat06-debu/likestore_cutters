"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Smartphone,
  Mail,
  UserPlus,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  LogOut,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface LoginClientProps {
  redirectTo: string;
  adminNotice?: string | null;
}

export function LoginClient({
  redirectTo,
  adminNotice = null,
}: LoginClientProps) {
  const router = useRouter();

  // Mobile OTP state
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<"phone" | "verify">("phone");
  const [demoOtpToast, setDemoOtpToast] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  // Email Password Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Register state
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    companyName: "",
    gstin: "",
  });
  const [regLoading, setRegLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        demoOtp?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to send OTP");
      } else {
        setOtpStep("verify");
        setDemoOtpToast(data.demoOtp ?? null);
      }
    } catch {
      setError("Network error while requesting OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: otpPhone, code: otpCode }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Invalid OTP code");
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Network error while verifying OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "CUSTOMER" }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role?: string };
      };
      if (!res.ok) {
        setError(data.error ?? "Invalid login credentials");
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Network error during sign in");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOutAdmin = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(regForm),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Registration failed");
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Network error during registration");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="bg-[#F9FAFB] py-5 sm:py-10">
      <div className="mx-auto max-w-lg px-3 sm:px-4">
        <Card>
          <CardHeader className="border-b border-[#E5E7EB]">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ShieldCheck className="h-5 w-5 text-[#0F2942]" />
              Customer Sign In &amp; B2B/B2C Registration
            </CardTitle>
            <p className="text-xs text-[#6B7280]">
              Sign in with Mobile OTP, email &amp; password, or create a new buyer account.
            </p>
          </CardHeader>

          <CardContent className="pt-4 sm:pt-5">
            {adminNotice && (
              <div className="mb-4 space-y-2 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-3.5 py-2.5 text-xs text-[#92400E]">
                <p className="font-medium">{adminNotice}</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    asChild
                    className="h-7 bg-[#0F2942] px-2.5 text-[11px] text-white hover:bg-[#16324F]"
                  >
                    <Link href="/admin">Open Admin Portal</Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={signingOut}
                    onClick={() => void handleSignOutAdmin()}
                    className="h-7 border-[#92400E]/30 bg-white px-2.5 text-[11px] text-[#92400E] hover:bg-[#FFFBEB]"
                  >
                    <LogOut className="h-3 w-3" />
                    {signingOut ? "Signing out..." : "Sign out"}
                  </Button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {error}
              </div>
            )}

            <Tabs
              defaultValue="otp"
              onValueChange={() => {
                setError(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="otp" className="px-1.5 sm:px-3 text-[11px] sm:text-xs gap-1 sm:gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 shrink-0" />
                  <span>Mobile OTP</span>
                </TabsTrigger>
                <TabsTrigger value="email" className="px-1.5 sm:px-3 text-[11px] sm:text-xs gap-1 sm:gap-1.5">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>Email Login</span>
                </TabsTrigger>
                <TabsTrigger value="register" className="px-1.5 sm:px-3 text-[11px] sm:text-xs gap-1 sm:gap-1.5">
                  <UserPlus className="h-3.5 w-3.5 shrink-0" />
                  <span>Register</span>
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: 10-Digit Mobile OTP */}
              <TabsContent value="otp" className="space-y-4 pt-3">
                {otpStep === "phone" ? (
                  <form
                    onSubmit={(e) => void handleRequestOtp(e)}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="otpPhone">10-Digit Indian Mobile Number</Label>
                      <div className="flex">
                        <span className="inline-flex items-center rounded-l-md border border-r-0 border-[#E5E7EB] bg-[#F9FAFB] px-3 font-mono text-xs font-semibold text-[#4B5563]">
                          +91
                        </span>
                        <Input
                          id="otpPhone"
                          type="tel"
                          required
                          maxLength={10}
                          value={otpPhone}
                          onChange={(e) =>
                            setOtpPhone(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="9811000002"
                          className="rounded-l-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B7280]">
                      <span>Quick Demo Mobile:</span>
                      <button
                        type="button"
                        onClick={() => setOtpPhone("9811000002")}
                        className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 font-mono text-[#0F2942] hover:bg-white cursor-pointer"
                      >
                        9811000002 (Rajesh Sharma)
                      </button>
                    </div>

                    <Button
                      type="submit"
                      disabled={otpLoading}
                      className="w-full"
                    >
                      {otpLoading ? "Sending OTP..." : "Send 6-Digit OTP"}
                    </Button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => void handleVerifyOtp(e)}
                    className="space-y-4"
                  >
                    {demoOtpToast && (
                      <div className="flex items-center justify-between gap-2 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-3.5 py-2.5 text-xs text-[#92400E]">
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-4 w-4 shrink-0" />
                          <span>
                            Dev OTP for +91-{otpPhone}:{" "}
                            <strong className="font-mono text-sm">
                              {demoOtpToast}
                            </strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOtpCode(demoOtpToast)}
                          className="rounded border border-[#92400E]/30 bg-white px-2 py-0.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FFFBEB] cursor-pointer"
                        >
                          Fill OTP
                        </button>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="otpCode">
                        Enter 6-Digit OTP sent to +91-{otpPhone}
                      </Label>
                      <Input
                        id="otpCode"
                        type="text"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="6-digit OTP"
                        className="font-mono tracking-widest text-center text-base"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setOtpStep("phone");
                          setOtpCode("");
                          setDemoOtpToast(null);
                        }}
                      >
                        Change Number
                      </Button>
                      <Button
                        type="submit"
                        disabled={otpLoading}
                        className="flex-1"
                      >
                        {otpLoading ? "Verifying..." : "Verify & Login"}
                      </Button>
                    </div>
                  </form>
                )}
              </TabsContent>

              {/* Tab 2: Email & Password Login */}
              <TabsContent value="email" className="space-y-4 pt-3">
                <form
                  onSubmit={(e) => void handleEmailLogin(e)}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="loginEmail">Email Address</Label>
                    <Input
                      id="loginEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rajesh.sharma@precisioncnc.in"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loginPassword">Password</Label>
                    <Input
                      id="loginPassword"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] p-3 text-[11px]">
                    <span className="font-bold text-[#111827]">
                      Demo Customer Account:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("rajesh.sharma@precisioncnc.in");
                        setPassword("Customer@123");
                        setError(null);
                      }}
                      className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 font-mono font-semibold text-[#0F2942] hover:border-[#0F2942] cursor-pointer"
                    >
                      Fill Demo Customer
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full"
                  >
                    {loginLoading ? "Signing In..." : "Sign In with Password"}
                  </Button>
                </form>
              </TabsContent>

              {/* Tab 3: Register */}
              <TabsContent value="register" className="space-y-4 pt-3">
                <form
                  onSubmit={(e) => void handleRegister(e)}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="regName">Full Name *</Label>
                      <Input
                        id="regName"
                        required
                        value={regForm.name}
                        onChange={(e) =>
                          setRegForm({ ...regForm, name: e.target.value })
                        }
                        placeholder="Vikram Singh"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="regPhone">10-Digit Mobile *</Label>
                      <Input
                        id="regPhone"
                        required
                        maxLength={10}
                        value={regForm.phone}
                        onChange={(e) =>
                          setRegForm({
                            ...regForm,
                            phone: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder="9811223344"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="regEmail">Email Address *</Label>
                    <Input
                      id="regEmail"
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) =>
                        setRegForm({ ...regForm, email: e.target.value })
                      }
                      placeholder="buyer@workshop.in"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="regPassword">Password (min 8 chars) *</Label>
                    <Input
                      id="regPassword"
                      type="password"
                      required
                      minLength={8}
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password: e.target.value })
                      }
                      placeholder="Create a strong password"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="regCompany">Company Name (Optional)</Label>
                      <Input
                        id="regCompany"
                        value={regForm.companyName}
                        onChange={(e) =>
                          setRegForm({ ...regForm, companyName: e.target.value })
                        }
                        placeholder="Apex CNC Works"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="regGstin">GSTIN (Optional)</Label>
                      <Input
                        id="regGstin"
                        maxLength={15}
                        value={regForm.gstin}
                        onChange={(e) =>
                          setRegForm({
                            ...regForm,
                            gstin: e.target.value.toUpperCase(),
                          })
                        }
                        placeholder="07AABCP5678M1Z2"
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={regLoading}
                    className="w-full"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {regLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3.5 text-xs">
              <span className="text-[#6B7280]">Store Administrator?</span>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:underline"
              >
                Go to Admin Login
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
