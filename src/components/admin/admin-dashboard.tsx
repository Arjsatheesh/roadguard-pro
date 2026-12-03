"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Bot,
  CheckCircle2,
  IndianRupee,
  Lock,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast-provider";
import type {
  HelpRequest,
  PartnerProfile,
  PartnerVerificationStatus,
  UserAccount,
  UserRole,
} from "@/types";

interface AdminPayload {
  metrics: {
    totalRequests: number;
    activeRequests: number;
    totalPartners: number;
    onlinePartners: number;
    pendingVerification: number;
    totalVehicles: number;
    totalUsers: number;
    diagnosesCount: number;
    totalGmvInr: number;
  };
  partners: PartnerProfile[];
  requests: HelpRequest[];
  users: UserAccount[];
}

export function AdminDashboard() {
  const { showToast } = useToast();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);

  // Admin login gate state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [updatingPartnerId, setUpdatingPartnerId] = useState<string | null>(
    null
  );
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setRequiresAuth(true);
        setData(null);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as AdminPayload;
        setRequiresAuth(false);
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: adminEmail,
          password: adminPassword,
          role: "admin",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error ?? "Invalid admin credentials.");
        return;
      }
      showToast("Admin Access Granted", {
        description: `Signed in as ${json.user?.name ?? "Admin"}.`,
      });
      setAdminPassword("");
      await loadAdmin();
    } catch {
      setAuthError("Network error while verifying admin credentials.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleAdminLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    setRequiresAuth(true);
    showToast("Admin Signed Out", { variant: "info" });
  }

  async function handlePartnerStatus(
    id: string,
    verificationStatus: PartnerVerificationStatus
  ) {
    setUpdatingPartnerId(id);
    try {
      const res = await fetch(`/api/partners/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationStatus }),
      });
      if (res.ok) {
        showToast(
          verificationStatus === "verified"
            ? "Partner approved"
            : "Partner suspended",
          {
            variant: verificationStatus === "verified" ? "success" : "info",
          }
        );
        await loadAdmin();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error ?? "Action denied", { variant: "error" });
      }
    } finally {
      setUpdatingPartnerId(null);
    }
  }

  if (loading && !data && !requiresAuth) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
        Verifying admin session...
      </div>
    );
  }

  if (requiresAuth) {
    return (
      <div className="container mx-auto px-4 py-14 sm:py-20 max-w-md">
        <Card className="border-accent/30 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent border border-accent/30">
              <Lock className="h-6 w-6" />
            </div>
            <Badge variant="accent" className="mx-auto mb-2">
              Restricted Operations Console
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Admin Sign In Required
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Enter your administrator email and password to access fleet
              controls and registered user accounts.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Admin Email *
                </label>
                <Input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@roadguard.in"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Admin Password *
                </label>
                <Input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {authError && (
                <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full"
                disabled={signingIn}
              >
                {signingIn ? "Verifying..." : "Unlock Admin Panel"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) return null;

  const { metrics, partners, requests, users } = data;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="accent" className="mb-2">
            Operations & Trust Console
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            RoadGuard Admin Panel
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor pan-India dispatches, verify service partners, and inspect
            AI triage activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <Button
            variant="outline"
            size="sm"
            onClick={loadAdmin}
            disabled={loading}
            className="gap-1.5"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Snapshot
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleAdminLogout}
            className="gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            Lock & Sign Out
          </Button>
        </div>
      </div>

      {/* Platform KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Active / Total Jobs</p>
          <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-2">
            <Activity className="h-5 w-5 text-accent" />
            {metrics.activeRequests} / {metrics.totalRequests}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Online Partners</p>
          <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-success" />
            {metrics.onlinePartners} / {metrics.totalPartners}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">AI Diagnoses Run</p>
          <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-2">
            <Bot className="h-5 w-5 text-accent" />
            {metrics.diagnosesCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Estimated GMV</p>
          <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-1">
            <IndianRupee className="h-5 w-5 text-accent" />
            {metrics.totalGmvInr.toLocaleString("en-IN")}
          </p>
        </Card>
      </div>

      {/* Partner Verification & Fleet Moderation */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Partner Verification & Fleet Status
            </h2>
            <p className="text-xs text-muted-foreground">
              Approve pending workshops or suspend non-compliant partners.
            </p>
          </div>
          {metrics.pendingVerification > 0 && (
            <Badge variant="accent">
              {metrics.pendingVerification} pending review
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="rounded-xl border border-border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">
                    {partner.businessName}
                  </p>
                  <Badge
                    variant={
                      partner.verificationStatus === "verified"
                        ? "success"
                        : partner.verificationStatus === "pending"
                          ? "accent"
                          : "secondary"
                    }
                  >
                    {partner.verificationStatus}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {partner.isOnline ? "● Online" : "○ Offline"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {partner.name} • {partner.city} •{" "}
                  <span className="font-mono">{partner.vehicleNumber}</span> •{" "}
                  {partner.completedJobs} jobs • ₹
                  {partner.earningsInr.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {partner.verificationStatus !== "verified" && (
                  <Button
                    size="sm"
                    variant="accent"
                    disabled={updatingPartnerId === partner.id}
                    onClick={() => handlePartnerStatus(partner.id, "verified")}
                    className="gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                )}
                {partner.verificationStatus !== "suspended" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={updatingPartnerId === partner.id}
                    onClick={() => handlePartnerStatus(partner.id, "suspended")}
                    className="gap-1.5"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Live Requests + Registered Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-foreground">
              All Dispatches ({requests.length})
            </h2>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {requests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-border bg-muted/20 p-3.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold">
                      #{req.id}
                    </span>
                    <Badge variant="accent">
                      {req.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="font-medium text-foreground mt-1">
                    {req.serviceTitle} • {req.customerName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {req.locationLabel}
                  </p>
                </div>
                <span className="font-bold text-accent shrink-0">
                  ₹{req.estimatedPriceInr}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Users className="h-4 w-4 text-accent" />
              Registered Accounts ({users.length} users • {metrics.totalVehicles}{" "}
              vehicles)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "driver", "partner", "admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize border transition-colors ${
                    roleFilter === r
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {users
              .filter((u) => roleFilter === "all" || u.role === roleFilter)
              .map((user) => (
                <div
                  key={user.id}
                  className="rounded-xl border border-border bg-muted/20 p-3.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email} • {user.phone} • {user.city ?? "India"}
                    </p>
                    {user.vehicleNumber && (
                      <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                        Vehicle: {user.vehicleNumber}
                      </p>
                    )}
                  </div>
                  <Badge variant="secondary" className="capitalize shrink-0">
                    {user.role}
                  </Badge>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
