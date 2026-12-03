"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Car,
  Check,
  LocateFixed,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ServiceIcon } from "@/components/service-icon";
import { LiveTracker } from "@/components/requests/live-tracker";
import {
  PRESET_LOCATIONS,
  SERVICE_CATALOG,
  VEHICLE_MULTIPLIERS,
  calculateEstimate,
} from "@/lib/data";
import type { HelpRequest, ServiceId, VehicleProfile, VehicleType } from "@/types";
import { cn } from "@/lib/utils";

export function RequestHelpFlow() {
  const searchParams = useSearchParams();
  const initialServiceParam = searchParams.get("service") as ServiceId | null;
  const initialVehicleTypeParam = searchParams.get("vehicleType") as VehicleType | null;
  const initialVehicleNumberParam = searchParams.get("vehicleNumber");
  const initialLatParam = searchParams.get("lat");
  const initialLngParam = searchParams.get("lng");

  const validInitialService = SERVICE_CATALOG.some(
    (s) => s.id === initialServiceParam
  )
    ? (initialServiceParam as ServiceId)
    : "towing";
  const validInitialVehicleType =
    initialVehicleTypeParam &&
    Object.prototype.hasOwnProperty.call(
      VEHICLE_MULTIPLIERS,
      initialVehicleTypeParam
    )
      ? initialVehicleTypeParam
      : "sedan";

  const parsedLat = initialLatParam ? Number(initialLatParam) : NaN;
  const parsedLng = initialLngParam ? Number(initialLngParam) : NaN;
  const hasMapPin = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedService, setSelectedService] =
    useState<ServiceId>(validInitialService);
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    validInitialVehicleType
  );
  const [vehicleNumber, setVehicleNumber] = useState(
    initialVehicleNumberParam || "MH-01-AB-2048"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [locationLabel, setLocationLabel] = useState(
    hasMapPin
      ? `Pinned Location (${parsedLat.toFixed(4)}, ${parsedLng.toFixed(4)})`
      : PRESET_LOCATIONS[0].label
  );
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({
    lat: hasMapPin ? parsedLat : PRESET_LOCATIONS[0].lat,
    lng: hasMapPin ? parsedLng : PRESET_LOCATIONS[0].lng,
  });
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");

  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeRequest, setActiveRequest] = useState<HelpRequest | null>(null);
  const [recentRequests, setRecentRequests] = useState<HelpRequest[]>([]);
  const [garageVehicles, setGarageVehicles] = useState<VehicleProfile[]>([]);

  // Pre-fill signed-in user info, garage vehicles & recent requests
  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const [meRes, reqRes, vehRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/requests"),
          fetch("/api/vehicles"),
        ]);

        if (!cancelled && meRes.ok) {
          const meData = await meRes.json();
          if (meData.user) {
            setCustomerName((prev) => prev || meData.user.name || "");
            setCustomerPhone((prev) => prev || meData.user.phone || "");
            if (meData.user.vehicleNumber && !initialVehicleNumberParam) {
              setVehicleNumber(meData.user.vehicleNumber);
            }
          }
        }

        if (!cancelled && reqRes.ok) {
          const reqData = await reqRes.json();
          if (Array.isArray(reqData.requests)) {
            setRecentRequests(reqData.requests);
          }
        }

        if (!cancelled && vehRes.ok) {
          const vehData = await vehRes.json();
          if (Array.isArray(vehData.vehicles)) {
            setGarageVehicles(vehData.vehicles);
          }
        }
      } catch {
        // Ignore silent preload failures
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [initialVehicleNumberParam]);

  const currentService = useMemo(
    () =>
      SERVICE_CATALOG.find((s) => s.id === selectedService) ??
      SERVICE_CATALOG[0],
    [selectedService]
  );

  const estimatedPrice = useMemo(
    () => calculateEstimate(selectedService, vehicleType),
    [selectedService, vehicleType]
  );

  function handleDetectLocation() {
    setError(null);
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported in this browser. Pick a preset or enter your location.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        setLocationLabel(
          `GPS Pin (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
        );
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setError(
          "Could not access browser GPS. Please pick a highway preset or type your location."
        );
      },
      { timeout: 6000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !customerPhone.trim() || !locationLabel.trim()) {
      setError("Please fill in your name, phone number, and location.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          serviceId: selectedService,
          vehicleType,
          vehicleNumber,
          locationLabel,
          landmark,
          lat: coords.lat,
          lng: coords.lng,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to dispatch help request.");
        setIsSubmitting(false);
        return;
      }

      setActiveRequest(data.request);
      setRecentRequests((prev) => [data.request, ...prev]);
      setStep(3);
    } catch {
      setError("Network error while submitting request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRequestAction(action: "advance" | "cancel") {
    if (!activeRequest) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/requests/${activeRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setActiveRequest(data.request);
        setRecentRequests((prev) =>
          prev.map((r) => (r.id === data.request.id ? data.request : r))
        );
      }
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <Badge variant="accent" className="mb-3">
            24/7 Emergency Dispatch
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Request Roadside Help
          </h1>
          <p className="mt-2 text-muted-foreground">
            Select your issue, confirm your location, and get matched with a
            verified partner in minutes.
          </p>
        </div>

        {/* Step Pills */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          {[
            { num: 1, label: "Service" },
            { num: 2, label: "Location & Vehicle" },
            { num: 3, label: "Live Tracking" },
          ].map((item) => (
            <div
              key={item.num}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 border",
                step === item.num
                  ? "border-accent bg-accent text-white"
                  : step > item.num
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-border bg-card text-muted-foreground"
              )}
            >
              <span>
                {step > item.num ? <Check className="h-3.5 w-3.5" /> : item.num}
              </span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Service Selection */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICE_CATALOG.map((service) => {
              const isSelected = selectedService === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedService(service.id)}
                  className={cn(
                    "text-left rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5",
                    isSelected
                      ? "border-accent bg-accent/5 ring-2 ring-accent/30 shadow-md"
                      : "border-border bg-card hover:border-accent/40"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-xl",
                        isSelected
                          ? "bg-accent text-white"
                          : "bg-accent/10 text-accent"
                      )}
                    >
                      <ServiceIcon id={service.id} className="h-5 w-5" />
                    </div>
                    {service.popular && (
                      <Badge variant="secondary">Popular</Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {service.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      From ₹{service.basePriceInr}
                    </span>
                    <span className="text-muted-foreground">
                      ETA {service.etaMinutes}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div>
              <p className="text-sm text-muted-foreground">Selected service</p>
              <p className="text-lg font-bold text-foreground">
                {currentService.title} •{" "}
                <span className="text-accent">
                  Starts at ₹{currentService.basePriceInr}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <Link href="/diagnose" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto gap-1.5">
                  <Sparkles className="h-4 w-4 text-accent" />
                  AI Diagnose
                </Button>
              </Link>
              <Button
                variant="accent"
                size="lg"
                className="w-full sm:w-auto"
                onClick={() => setStep(2)}
              >
                Continue to Location
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Location & Vehicle Details */}
      {step === 2 && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-foreground">
                    1. Where are you stranded?
                  </h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDetectLocation}
                    disabled={isLocating}
                    className="gap-1.5"
                  >
                    <LocateFixed className="h-4 w-4 text-accent" />
                    {isLocating ? "Detecting..." : "Use GPS Location"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Street, Highway, or Area *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-accent" />
                    <Input
                      value={locationLabel}
                      onChange={(e) => setLocationLabel(e.target.value)}
                      placeholder="e.g., Western Express Hwy, Andheri East, Mumbai"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Quick Highway / City Presets
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_LOCATIONS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setLocationLabel(preset.label);
                          setCoords({ lat: preset.lat, lng: preset.lng });
                        }}
                        className={cn(
                          "text-xs rounded-lg border px-2.5 py-1.5 transition-colors",
                          locationLabel === preset.label
                            ? "border-accent bg-accent/10 text-accent font-medium"
                            : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {preset.label.split(",")[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Nearby Landmark (Optional)
                  </label>
                  <Input
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g., Opposite Indian Oil Petrol Pump"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-foreground">
                  2. Vehicle & Contact Details
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                {garageVehicles.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                        <Car className="h-3.5 w-3.5 text-accent" />
                        Quick Pick from My Garage
                      </label>
                      <Link
                        href="/garage"
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Manage Garage
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {garageVehicles.map((veh) => (
                        <button
                          key={veh.id}
                          type="button"
                          onClick={() => {
                            setVehicleNumber(veh.registrationNumber);
                            setVehicleType(veh.vehicleType);
                          }}
                          className={cn(
                            "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                            vehicleNumber === veh.registrationNumber
                              ? "border-accent bg-accent/10 text-accent"
                              : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {veh.makeModel} ({veh.registrationNumber})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-2">
                    Vehicle Type
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                      Object.entries(VEHICLE_MULTIPLIERS) as [
                        VehicleType,
                        { label: string; factor: number },
                      ][]
                    ).map(([type, info]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setVehicleType(type)}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                          vehicleType === type
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {info.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Your Name *
                    </label>
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Mehta"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Mobile Number *
                    </label>
                    <Input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Vehicle Reg. No. *
                    </label>
                    <Input
                      value={vehicleNumber}
                      onChange={(e) =>
                        setVehicleNumber(e.target.value.toUpperCase())
                      }
                      placeholder="MH-01-AB-2048"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Issue Notes (Optional)
                  </label>
                  <Input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Car won't crank, hazard lights on"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-4">
            <Card className="sticky top-24">
              <CardHeader>
                <h3 className="text-base font-semibold text-foreground">
                  Estimated Dispatch Summary
                </h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-white">
                    <ServiceIcon id={selectedService} className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      {currentService.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ETA {currentService.etaMinutes}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vehicle Type</span>
                    <span className="font-medium">
                      {VEHICLE_MULTIPLIERS[vehicleType].label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Upfront Estimate</span>
                    <span className="text-lg font-bold text-accent">
                      ₹{estimatedPrice}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2.5 pt-2">
                  <Button
                    type="submit"
                    variant="accent"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Dispatching Partner..." : "Dispatch Help Now"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full gap-1.5"
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Change Service
                  </Button>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
                  <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
                  <span>Pay only after service completion.</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      )}

      {/* Step 3: Live Tracker */}
      {step === 3 && activeRequest && (
        <LiveTracker
          request={activeRequest}
          isUpdating={isUpdating}
          onAdvance={() => handleRequestAction("advance")}
          onCancel={() => handleRequestAction("cancel")}
          onNewRequest={() => {
            setActiveRequest(null);
            setStep(1);
          }}
        />
      )}

      {/* Recent Requests Switcher */}
      {recentRequests.length > 0 && step !== 3 && (
        <div className="mt-12 pt-8 border-t border-border">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Active & Recent Requests
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentRequests.slice(0, 4).map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-foreground">
                      #{req.id}
                    </span>
                    <Badge variant="accent">
                      {req.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {req.serviceTitle} • ₹{req.estimatedPriceInr}
                  </p>
                  <p className="text-xs text-muted-foreground truncate max-w-xs">
                    {req.locationLabel}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveRequest(req);
                    setStep(3);
                  }}
                >
                  Track
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
