"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  IndianRupee,
  MapPin,
  Power,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast-provider";
import { LeafletMap } from "@/components/map/leaflet-map";
import type { HelpRequest, PartnerProfile } from "@/types";
import { cn } from "@/lib/utils";

export function ProviderDashboard() {
  const { showToast } = useToast();
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>("prt_1");
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);
  const [togglingDuty, setTogglingDuty] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/partners").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/requests").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([pData, rData]) => {
        if (cancelled) return;
        if (Array.isArray(pData?.partners)) {
          setPartners(pData.partners);
          if (pData.partners[0]?.id) {
            setSelectedPartnerId(pData.partners[0].id);
          }
        }
        if (Array.isArray(rData?.requests)) {
          setRequests(rData.requests);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const activePartner =
    partners.find((p) => p.id === selectedPartnerId) ?? partners[0] ?? null;

  async function handleToggleOnline() {
    if (!activePartner) return;
    setTogglingDuty(true);
    try {
      const res = await fetch(`/api/partners/${activePartner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOnline: !activePartner.isOnline }),
      });
      const data = await res.json();
      if (res.ok && data.partner) {
        setPartners((prev) =>
          prev.map((p) => (p.id === data.partner.id ? data.partner : p))
        );
        showToast(
          data.partner.isOnline
            ? "You are now Online"
            : "You are now Offline",
          { variant: data.partner.isOnline ? "success" : "info" }
        );
      }
    } finally {
      setTogglingDuty(false);
    }
  }

  async function handleJobAction(id: string, action: "advance" | "cancel") {
    setUpdatingJobId(id);
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setRequests((prev) =>
          prev.map((r) => (r.id === data.request.id ? data.request : r))
        );
        showToast(`Job #${data.request.id} updated`, {
          description: `Status is now ${data.request.status.replace("_", " ")}.`,
        });
        // Refresh partner earnings/job count after completion
        const pRes = await fetch("/api/partners");
        if (pRes.ok) {
          const pData = await pRes.json();
          if (Array.isArray(pData.partners)) setPartners(pData.partners);
        }
      }
    } finally {
      setUpdatingJobId(null);
    }
  }

  const activeJobs = requests.filter(
    (r) => r.status !== "completed" && r.status !== "cancelled"
  );
  const completedJobs = requests.filter((r) => r.status === "completed");
  const primaryJob = activeJobs[0] ?? null;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-6xl space-y-8">
      {/* Header + Partner Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <Badge variant="accent" className="mb-2">
            Service Provider Command Center
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {activePartner
              ? `${activePartner.businessName} Dashboard`
              : "Provider Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage duty status, live dispatch queue, route telemetry, and payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {partners.length > 0 && (
            <select
              value={selectedPartnerId}
              onChange={(e) => setSelectedPartnerId(e.target.value)}
              className="h-10 rounded-xl border border-input bg-card px-3 text-sm text-foreground"
            >
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.city}
                </option>
              ))}
            </select>
          )}
          {activePartner && (
            <Button
              type="button"
              variant={activePartner.isOnline ? "accent" : "outline"}
              size="sm"
              disabled={togglingDuty}
              onClick={handleToggleOnline}
              className="gap-2"
            >
              <Power className="h-4 w-4" />
              {activePartner.isOnline ? "Online • Taking Jobs" : "Offline"}
            </Button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      {activePartner && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Total Earnings</p>
            <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-1">
              <IndianRupee className="h-5 w-5 text-accent" />
              {activePartner.earningsInr.toLocaleString("en-IN")}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Completed Assists</p>
            <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              {activePartner.completedJobs}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Driver Rating</p>
            <p className="mt-1 text-2xl font-bold text-foreground flex items-center gap-1.5">
              <Star className="h-5 w-5 text-warning fill-current" />
              {activePartner.rating.toFixed(1)}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Active Queue</p>
            <p className="mt-1 text-2xl font-bold text-accent flex items-center gap-2">
              <Truck className="h-5 w-5" />
              {activeJobs.length}
            </p>
          </Card>
        </div>
      )}

      {/* Map + Live Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              Live Dispatch Radar
            </h2>
            <span className="text-xs text-muted-foreground">
              {primaryJob
                ? `Active target: #${primaryJob.id}`
                : "No active SOS pins"}
            </span>
          </div>
          <LeafletMap
            center={[
              primaryJob?.lat ?? activePartner?.lat ?? 19.1136,
              primaryJob?.lng ?? activePartner?.lng ?? 72.8697,
            ]}
            zoom={12}
            partners={activePartner ? [activePartner] : partners}
            userPin={
              primaryJob
                ? {
                    lat: primaryJob.lat ?? 19.1136,
                    lng: primaryJob.lng ?? 72.8697,
                    label: `${primaryJob.serviceTitle} • ${primaryJob.locationLabel}`,
                  }
                : null
            }
            showRouteToFirstPartner={Boolean(primaryJob)}
            heightClass="h-[340px]"
          />
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-base font-semibold text-foreground">
              Incoming Jobs ({activeJobs.length})
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeJobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Queue clear! Create a request in Request Help to dispatch a job
                here.
              </div>
            ) : (
              activeJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-foreground">
                      #{job.id}
                    </span>
                    <Badge variant="accent">
                      {job.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                    <Wrench className="h-4 w-4 text-accent" />
                    {job.serviceTitle} • ₹{job.estimatedPriceInr}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                    {job.locationLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {job.customerName} • {job.vehicleNumber} • OTP:{" "}
                    <span className="font-mono font-bold text-foreground">
                      {job.otp}
                    </span>
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="accent"
                      size="sm"
                      className="flex-1"
                      disabled={
                        !activePartner?.isOnline || updatingJobId === job.id
                      }
                      onClick={() => handleJobAction(job.id, "advance")}
                    >
                      {job.status === "searching"
                        ? "Accept Job"
                        : job.status === "matched"
                          ? "Start Trip"
                          : job.status === "en_route"
                            ? "Mark Arrived"
                            : "Complete Job"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={updatingJobId === job.id}
                      onClick={() => handleJobAction(job.id, "cancel")}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Completed Jobs History */}
      {completedJobs.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-foreground">
              Completed Jobs ({completedJobs.length})
            </h2>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {completedJobs.map((job) => (
              <div
                key={job.id}
                className={cn(
                  "rounded-xl border border-border p-3.5 flex items-center justify-between text-sm"
                )}
              >
                <div>
                  <p className="font-semibold text-foreground">
                    #{job.id} • {job.serviceTitle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {job.customerName} • {job.locationLabel}
                  </p>
                </div>
                <Badge variant="success">+₹{job.estimatedPriceInr}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
