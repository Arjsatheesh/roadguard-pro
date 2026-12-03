"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Car,
  KeyRound,
  Shield,
  Smartphone,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast-provider";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";

interface AuthFormProps {
  mode: "login" | "register";
}

type LoginMethod = "password" | "otp" | "forgot";

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const isRegister = mode === "register";

  const [role, setRole] = useState<UserRole>("driver");
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("password");

  // Standard register / password fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // OTP / Reset fields
  const [identifier, setIdentifier] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function fillDemo(targetRole: "driver" | "partner") {
    setRole(targetRole);
    setError(null);
    const demoEmail =
      targetRole === "partner" ? "partner@roadguard.in" : "driver@roadguard.in";
    setEmail(demoEmail);
    setIdentifier(demoEmail);
    setPassword("demo1234");
  }

  function switchLoginMethod(next: LoginMethod) {
    setLoginMethod(next);
    setError(null);
    setOtpSent(false);
    setOtpCode("");
    setDemoOtpHint(null);
    if (!identifier && email) {
      setIdentifier(email);
    }
  }

  async function handlePasswordOrRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name, phone, city, vehicleNumber, email, password, role }
        : { email, password, role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        setIsSubmitting(false);
        return;
      }

      showToast(isRegister ? "Account created" : "Signed in", {
        description: `Welcome, ${data.user?.name ?? "Driver"}!`,
      });
      const destination =
        data.user?.role === "partner" ? "/provider" : "/get-help";
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  async function handleSendOtp() {
    setError(null);
    if (!identifier.trim()) {
      setError("Enter your registered email or mobile number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint =
        loginMethod === "forgot"
          ? "/api/auth/password/forgot"
          : "/api/auth/otp/send";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not send OTP.");
        return;
      }

      setOtpSent(true);
      setDemoOtpHint(data.demoOtp ?? null);
      showToast("OTP Sent", {
        description: `Demo OTP for ${data.maskedTarget}: ${data.demoOtp}`,
        variant: "info",
      });
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtpLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, code: otpCode, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid OTP code.");
        setIsSubmitting(false);
        return;
      }

      showToast("OTP Verified", {
        description: `Welcome back, ${data.user?.name ?? "Driver"}!`,
      });
      const destination =
        data.user?.role === "partner" ? "/provider" : "/get-help";
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error during OTP verification.");
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          code: otpCode,
          newPassword,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to reset password.");
        setIsSubmitting(false);
        return;
      }

      showToast("Password Updated", {
        description: "You can now log in with your new password.",
      });
      if (data.user?.email) {
        setEmail(data.user.email);
      }
      setPassword("");
      setNewPassword("");
      switchLoginMethod("password");
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:py-16 max-w-md">
      <Card>
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <Shield className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {isRegister
              ? "Create your RoadGuard account"
              : loginMethod === "forgot"
                ? "Reset your password"
                : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRegister
              ? "Sign up as a Driver for faster emergency dispatch or join as a Partner."
              : loginMethod === "forgot"
                ? "Verify your email or phone with a 6-digit OTP to set a new password."
                : "Log in with your password or an instant 6-digit OTP."}
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Role Selector (Driver / Partner) */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
            <button
              type="button"
              onClick={() => setRole("driver")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
                role === "driver"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Car className="h-4 w-4 text-accent" />
              Driver
            </button>
            <button
              type="button"
              onClick={() => setRole("partner")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all",
                role === "partner"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Wrench className="h-4 w-4 text-accent" />
              Service Partner
            </button>
          </div>

          {/* Login Method Tabs (Password vs OTP) */}
          {!isRegister && loginMethod !== "forgot" && (
            <div className="grid grid-cols-2 gap-2 border-b border-border pb-3">
              <button
                type="button"
                onClick={() => switchLoginMethod("password")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors",
                  loginMethod === "password"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Password
              </button>
              <button
                type="button"
                onClick={() => switchLoginMethod("otp")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors",
                  loginMethod === "otp"
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Login with OTP
              </button>
            </div>
          )}

          {/* Demo Autofill for Driver / Partner */}
          {!isRegister && loginMethod !== "forgot" && (
            <div className="rounded-xl border border-border bg-muted/40 p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Demo User Credentials (password:{" "}
                <code className="font-mono text-foreground">demo1234</code>)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo("driver")}
                >
                  Demo Driver
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo("partner")}
                >
                  Demo Partner
                </Button>
              </div>
            </div>
          )}

          {/* Mode A: Password Login or Register */}
          {(isRegister || loginMethod === "password") && (
            <form
              onSubmit={handlePasswordOrRegisterSubmit}
              className="space-y-3.5"
            >
              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Full Name *
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Mehta"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Mobile Number *
                      </label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        City
                      </label>
                      <Input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Kochi"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Vehicle Reg. Number (Optional)
                    </label>
                    <Input
                      value={vehicleNumber}
                      onChange={(e) =>
                        setVehicleNumber(e.target.value.toUpperCase())
                      }
                      placeholder="KL-01-AB-2048"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Email Address *
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-muted-foreground">
                    Password *
                  </label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => switchLoginMethod("forgot")}
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Please wait..."
                  : isRegister
                    ? "Create Account"
                    : "Log In"}
              </Button>
            </form>
          )}

          {/* Mode B: OTP Login or Forgot Password */}
          {!isRegister &&
            (loginMethod === "otp" || loginMethod === "forgot") && (
              <form
                onSubmit={
                  loginMethod === "otp"
                    ? handleVerifyOtpLogin
                    : handleResetPassword
                }
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Registered Email or Mobile *
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="driver@roadguard.in or 9876543210"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSendOtp}
                      disabled={isSubmitting}
                      className="shrink-0"
                    >
                      {otpSent ? "Resend" : "Send OTP"}
                    </Button>
                  </div>
                </div>

                {demoOtpHint && (
                  <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 flex items-center justify-between text-xs">
                    <span className="text-foreground">
                      Demo OTP:{" "}
                      <strong className="font-mono tracking-wider">
                        {demoOtpHint}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpCode(demoOtpHint)}
                      className="font-semibold text-accent hover:underline"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}

                {otpSent && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        6-Digit OTP Code *
                      </label>
                      <Input
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="123456"
                        maxLength={6}
                        inputMode="numeric"
                        className="font-mono tracking-widest"
                        required
                      />
                    </div>

                    {loginMethod === "forgot" && (
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          New Password (min 6 chars) *
                        </label>
                        <Input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          minLength={6}
                          required
                        />
                      </div>
                    )}
                  </>
                )}

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {otpSent && (
                  <Button
                    type="submit"
                    variant="accent"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Verifying..."
                      : loginMethod === "otp"
                        ? "Verify OTP & Log In"
                        : "Reset Password"}
                  </Button>
                )}

                {loginMethod === "forgot" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full gap-1.5"
                    onClick={() => switchLoginMethod("password")}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Password Login
                  </Button>
                )}
              </form>
            )}

          <p className="text-center text-xs text-muted-foreground">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-accent hover:underline"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                New to RoadGuard Pro?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-accent hover:underline"
                >
                  Create free account
                </Link>
              </>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
