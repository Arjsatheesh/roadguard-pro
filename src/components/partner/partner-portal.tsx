"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SERVICE_CATALOG } from "@/lib/data";
import type { HelpRequest, PartnerProfile, ServiceId } from "@/types";
import { cn } from "@/lib/utils";

export function PartnerPortal() {
  const [activeTab, setActiveTab] = useState<"onboard" | "dispatch">(
    "onboard"
  );
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Onboarding form state
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>([
    "towing",
    "puncture",
    "battery",
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdPartner, setCreatedPartner] = useState<PartnerProfile | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [pRes, rRes] = await Promise.all([
          fetch("/api/partners"),
          fetch("/api/requests"),
        ]);
        if (!cancelled && pRes.ok) {
          const pData = await pRes.json();
          if (Array.isArray(pData.partners)) setPartners(pData.partners);
        }
        if (!cancelled && rRes.ok) {
          const rData = await rRes.json();
          if (Array.isArray(rData.requests)) setRequests(rData.requests);
        }
      } catch {
        // Ignore silent fetch errors
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function toggleService(id: ServiceId) {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handlePartnerSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (selectedServices.length === 0) {
      setError("Select at least one roadside service you provide.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          businessName,
          phone,
          city,
          vehicleNumber,
          services: selectedServices,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit partner application.");
        setSubmitting(false);
        return;
      }
      setCreatedPartner(data.partner);
      setPartners((prev) => [data.partner, ...prev]);
      setName("");
      setBusinessName("");
      setPhone("");
      setVehicleNumber("");
    } catch {
      setError("Network error while registering partner.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdvanceJob(id: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "advance" }),
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setRequests((prev) =>
          prev.map((r) => (r.id === data.request.id ? data.request : r))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-6xl space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <Badge variant="accent" className="mb-3">
            RoadGuard Partner Network
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Grow Your Garage & Towing Business
          </h1>
          <p className="mt-3 text-muted-foreground text-base sm:text-lg">
            Receive high-intent roadside breakdown dispatches nearby, track
            payouts transparently, and earn on your own schedule across India.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-border bg-card p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab("onboard")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              activeTab === "onboard"
                ? "bg-accent text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Become a Partner
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dispatch")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors flex items-center gap-2",
              activeTab === "dispatch"
                ? "bg-accent text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Live Dispatch Queue
            <span className="rounded-full bg-background/20 px-1.5 py-0.5 text-xs">
              {requests.length}
            </span>
          </button>
        </div>
      </div>

      {/* Benefits Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: IndianRupee,
            title: "Instant UPI Settlements",
            text: "Weekly or same-day payouts with zero hidden platform deductions.",
          },
          {
            icon: Clock,
            title: "Nearby Dispatch Priority",
            text: "Smart geo-matching sends requests within 5 km first to cut dead mileage.",
          },
          {
            icon: ShieldCheck,
            title: "Verified Fleet Badge",
            text: "Stand out to stranded drivers with ratings, OTP verification & 24/7 support.",
          },
        ].map((item) => (
          <Card key={item.title} className="p-5 flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {item.text}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Tab 1: Onboarding Form + Active Network */}
      {activeTab === "onboard" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3">
            <CardHeader>
              <h2 className="text-xl font-bold text-foreground">
                Partner Onboarding Application
              </h2>
              <p className="text-sm text-muted-foreground">
                Add your workshop, tow vehicle, or mobile mechanic crew to the
                live demo network.
              </p>
            </CardHeader>
            <CardContent>
              {createdPartner && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-success/40 bg-success/10 p-4 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Welcome aboard, {createdPartner.businessName}!
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Partner ID{" "}
                      <span className="font-mono font-semibold">
                        {createdPartner.id}
                      </span>{" "}
                      is now active and eligible for{" "}
                      {createdPartner.services.length} service categories in{" "}
                      {createdPartner.city}.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handlePartnerSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Contact Person Name *
                    </label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Deshmukh"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Workshop / Fleet Name *
                    </label>
                    <Input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Deshmukh Tow & Auto Care"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Mobile Number *
                    </label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98220 11223"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Primary City *
                    </label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Service Vehicle No. *
                    </label>
                    <Input
                      value={vehicleNumber}
                      onChange={(e) =>
                        setVehicleNumber(e.target.value.toUpperCase())
                      }
                      placeholder="MH-04-TR-8810"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-2">
                    Services You Provide *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SERVICE_CATALOG.map((service) => {
                      const active = selectedServices.includes(service.id);
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => toggleService(service.id)}
                          className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-medium text-left transition-colors",
                            active
                              ? "border-accent bg-accent/10 text-accent"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {service.shortTitle}
                        </button>
                      );
                    })}
                  </div>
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
                  className="w-full sm:w-auto"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Activate Partner Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Verified Partners Roster */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <h2 className="text-lg font-bold text-foreground">
                Verified Partners ({partners.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Active crews ready to accept emergency requests.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-foreground">
                      {partner.businessName}
                    </p>
                    <Badge variant="success" className="gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      {partner.rating.toFixed(1)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {partner.name} • {partner.city} •{" "}
                    <span className="font-mono">{partner.vehicleNumber}</span>
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {partner.services.map((srv) => (
                      <span
                        key={srv}
                        className="rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground border border-border"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Partner Dispatch Queue */}
      {activeTab === "dispatch" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  isOnline
                    ? "bg-success/15 text-success"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">
                  Dispatch Availability:{" "}
                  <span className={isOnline ? "text-success" : "text-muted-foreground"}>
                    {isOnline ? "Online & Receiving Jobs" : "Offline"}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Manage incoming customer requests created from Request Help.
                </p>
              </div>
            </div>

            <Button
              variant={isOnline ? "outline" : "accent"}
              size="sm"
              onClick={() => setIsOnline((prev) => !prev)}
            >
              {isOnline ? "Go Offline" : "Go Online"}
            </Button>
          </div>

          {requests.length === 0 ? (
            <Card className="p-10 text-center text-muted-foreground text-sm">
              No active roadside requests yet. Create one in Request Help to see
              it appear here.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map((req) => {
                const isDone =
                  req.status === "completed" || req.status === "cancelled";
                return (
                  <Card key={req.id} className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-foreground">
                            #{req.id}
                          </span>
                          <Badge
                            variant={
                              req.status === "completed"
                                ? "success"
                                : req.status === "cancelled"
                                  ? "secondary"
                                  : "accent"
                            }
                          >
                            {req.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-foreground flex items-center gap-2">
                          <Wrench className="h-4 w-4 text-accent" />
                          {req.serviceTitle}
                        </h3>
                      </div>
                      <span className="text-lg font-bold text-accent">
                        ₹{req.estimatedPriceInr}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5 text-foreground font-medium">
                        <MapPin className="h-3.5 w-3.5 text-accent shrink-0" />
                        {req.locationLabel}
                      </p>
                      <p>
                        Customer: {req.customerName} ({req.customerPhone})
                      </p>
                      <p>
                        Vehicle: {req.vehicleNumber} ({req.vehicleType}) • OTP:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {req.otp}
                        </span>
                      </p>
                    </div>

                    <div className="pt-2 border-t border-border flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Assigned: {req.partner?.name ?? "Unassigned"}
                      </span>
                      {!isDone && (
                        <Button
                          variant="accent"
                          size="sm"
                          disabled={!isOnline || updatingId === req.id}
                          onClick={() => handleAdvanceJob(req.id)}
                        >
                          {updatingId === req.id
                            ? "Updating..."
                            : "Advance Job Status"}
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
