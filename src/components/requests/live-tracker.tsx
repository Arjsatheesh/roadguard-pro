"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast-provider";
import { LeafletMap } from "@/components/map/leaflet-map";
import type { HelpRequest, RequestStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_TIMELINE: {
  key: Exclude<RequestStatus, "cancelled">;
  label: string;
}[] = [
  { key: "searching", label: "Finding Partner" },
  { key: "matched", label: "Partner Assigned" },
  { key: "en_route", label: "On the Way" },
  { key: "arrived", label: "Arrived" },
  { key: "completed", label: "Completed" },
];

const PROGRESS_BY_STATUS: Record<RequestStatus, number> = {
  searching: 15,
  matched: 38,
  en_route: 70,
  arrived: 95,
  completed: 100,
  cancelled: 0,
};

interface LiveTrackerProps {
  request: HelpRequest;
  isUpdating: boolean;
  onAdvance: () => void;
  onCancel: () => void;
  onNewRequest: () => void;
}

export function LiveTracker({
  request,
  isUpdating,
  onAdvance,
  onCancel,
  onNewRequest,
}: LiveTrackerProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const activeStepIndex = STATUS_TIMELINE.findIndex(
    (s) => s.key === request.status
  );
  const progress = PROGRESS_BY_STATUS[request.status] ?? 0;
  const isTerminal =
    request.status === "completed" || request.status === "cancelled";

  const sharePath = `/track/${request.id}`;

  async function handleCopyShareLink() {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${sharePath}`
        : sharePath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      showToast("Family live tracking link copied", {
        description: `Anyone with #${request.id} link can view live ETA.`,
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Status Banner + Real OpenStreetMap Tracker */}
      <Card className="overflow-hidden">
        <div className="bg-primary px-6 py-5 text-primary-foreground flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-primary-foreground/70">
                Request #{request.id}
              </span>
              <Badge
                variant={
                  request.status === "cancelled"
                    ? "secondary"
                    : request.status === "completed"
                      ? "success"
                      : "accent"
                }
              >
                {request.status.replace("_", " ").toUpperCase()}
              </Badge>
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold">
              {request.status === "cancelled"
                ? "Request Cancelled"
                : request.status === "completed"
                  ? "Service Completed Safely"
                  : request.status === "arrived"
                    ? `${request.partner?.name ?? "Partner"} has arrived!`
                    : `${request.serviceTitle} Dispatch Active`}
            </h2>
          </div>

          {!isTerminal && (
            <div className="flex items-center gap-2 rounded-xl bg-primary-foreground/10 px-4 py-2.5">
              <Clock className="h-5 w-5 text-accent" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-primary-foreground/70">
                  Estimated Arrival
                </p>
                <p className="text-lg font-bold">
                  {request.etaMinutes === 0
                    ? "At location"
                    : `${request.etaMinutes} mins`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Live Leaflet Map */}
        <div className="p-4 border-b border-border bg-muted/30 space-y-4">
          <LeafletMap
            center={[request.lat ?? 19.1136, request.lng ?? 72.8697]}
            zoom={13}
            partners={request.partner ? [request.partner] : []}
            userPin={{
              lat: request.lat ?? 19.1136,
              lng: request.lng ?? 72.8697,
              label: request.locationLabel,
            }}
            showRouteToFirstPartner={!isTerminal}
            heightClass="h-[280px]"
          />

          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground mb-2">
              <span className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-accent" />
                {request.partner?.businessName ?? "Dispatch Hub"}
              </span>
              <span className="flex items-center gap-1.5 text-foreground font-semibold">
                <MapPin className="h-4 w-4 text-accent" />
                {request.locationLabel}
              </span>
            </div>

            <div className="relative h-2.5 rounded-full bg-border overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-700",
                  request.status === "cancelled"
                    ? "bg-muted-foreground/40"
                    : request.status === "completed"
                      ? "bg-success"
                      : "bg-accent"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>

            {!isTerminal && (
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Navigation className="h-3.5 w-3.5 text-accent animate-pulse" />
                  {request.partner
                    ? `${request.partner.distanceKm} km away • ${request.partner.vehicleNumber}`
                    : "Scanning nearby partners..."}
                </span>
                {request.lat && request.lng && (
                  <span className="font-mono">
                    {request.lat.toFixed(4)}, {request.lng.toFixed(4)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Status Stepper */}
        <CardContent className="pt-6">
          {request.status === "cancelled" ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              <XCircle className="h-5 w-5 text-destructive shrink-0" />
              <span>
                This roadside assistance request was cancelled. No charges were
                applied.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STATUS_TIMELINE.map((step, idx) => {
                const isDone = activeStepIndex >= idx;
                const isCurrent = activeStepIndex === idx;
                return (
                  <div
                    key={step.key}
                    className={cn(
                      "rounded-xl border p-3 text-center transition-colors",
                      isCurrent
                        ? "border-accent bg-accent/10"
                        : isDone
                          ? "border-success/40 bg-success/5"
                          : "border-border bg-muted/30 opacity-60"
                    )}
                  >
                    <div className="flex justify-center mb-1.5">
                      <CheckCircle2
                        className={cn(
                          "h-4 w-4",
                          isCurrent
                            ? "text-accent"
                            : isDone
                              ? "text-success"
                              : "text-muted-foreground"
                        )}
                      />
                    </div>
                    <p className="text-xs font-semibold text-foreground">
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Family Safety Share Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/5 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
            <Share2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Family Safety Live Share
            </p>
            <p className="text-xs text-muted-foreground">
              Share this live OpenStreetMap link with family so they can track
              your ETA and responder details.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyShareLink}
            className="gap-1.5"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Share Link
              </>
            )}
          </Button>
          <Link href={sharePath} target="_blank">
            <Button variant="accent" size="sm" className="gap-1.5">
              Open Live View
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Partner & Request Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-base font-semibold text-foreground">
              Assigned Partner
            </h3>
          </CardHeader>
          <CardContent className="space-y-4">
            {request.partner ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {request.partner.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {request.partner.businessName}
                    </p>
                  </div>
                  <Badge variant="success" className="gap-1">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {request.partner.rating.toFixed(1)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3.5 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Vehicle No.</p>
                    <p className="font-mono font-semibold text-foreground">
                      {request.partner.vehicleNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Completed Jobs
                    </p>
                    <p className="font-semibold text-foreground">
                      {request.partner.completedJobs}+ assists
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-accent/30 bg-accent/5 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-accent" />
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Share Start OTP on Arrival
                      </p>
                      <p className="text-lg font-mono font-bold tracking-widest text-foreground">
                        {request.otp}
                      </p>
                    </div>
                  </div>
                  <a href={`tel:${request.partner.phone}`}>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </Button>
                  </a>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Matching you with the closest verified partner...
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-base font-semibold text-foreground">
              Request Summary
            </h3>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Service</span>
              <span className="font-medium text-foreground">
                {request.serviceTitle}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Vehicle</span>
              <span className="font-medium text-foreground">
                {request.vehicleNumber} ({request.vehicleType})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Contact</span>
              <span className="font-medium text-foreground">
                {request.customerName} • {request.customerPhone}
              </span>
            </div>
            {request.landmark && (
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Landmark</span>
                <span className="font-medium text-foreground text-right">
                  {request.landmark}
                </span>
              </div>
            )}
            <div className="pt-3 border-t border-border flex justify-between items-center">
              <span className="font-medium text-foreground">
                Estimated Total
              </span>
              <span className="text-xl font-bold text-accent">
                ₹{request.estimatedPriceInr}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Pay via UPI, Card, or Cash only after the service is completed.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Simulation & Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground">
          Demo Controls: Simulate live partner updates or create another request.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          {!isTerminal && (
            <>
              <Button
                variant="accent"
                size="sm"
                onClick={onAdvance}
                disabled={isUpdating}
              >
                {isUpdating ? "Updating..." : "Simulate Next Status"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                disabled={isUpdating}
              >
                Cancel Request
              </Button>
            </>
          )}
          <Button variant="secondary" size="sm" onClick={onNewRequest}>
            New Help Request
          </Button>
        </div>
      </div>
    </div>
  );
}
