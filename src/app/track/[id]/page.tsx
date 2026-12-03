"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LeafletMap } from "@/components/map/leaflet-map";
import type { HelpRequest } from "@/types";

export default function FamilyTrackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [request, setRequest] = useState<HelpRequest | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchStatus() {
      try {
        const res = await fetch(`/api/requests/${encodeURIComponent(id)}`);
        if (!res.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!cancelled && data.request) {
          setRequest(data.request);
          setNotFound(false);
        }
      } catch {
        // Ignore transient network errors during poll
      }
    }

    fetchStatus();
    const timer = setInterval(fetchStatus, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-muted/20 py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-6">
          {notFound ? (
            <Card className="p-8 text-center space-y-4">
              <AlertTriangle className="h-10 w-10 text-warning mx-auto" />
              <h1 className="text-2xl font-bold text-foreground">
                Tracking Link Not Found
              </h1>
              <p className="text-sm text-muted-foreground">
                Request <span className="font-mono font-bold">#{id}</span> was
                not found or has expired.
              </p>
              <Link href="/get-help">
                <Button variant="accent">Open Request Help</Button>
              </Link>
            </Card>
          ) : !request ? (
            <Card className="p-10 text-center text-sm text-muted-foreground">
              Loading live family safety telemetry for #{id}...
            </Card>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge variant="accent" className="mb-2 gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Family Live Safety Share
                  </Badge>
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                    Tracking {request.customerName} (#{request.id})
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Vehicle {request.vehicleNumber} • {request.serviceTitle}
                  </p>
                </div>
                <Badge
                  variant={
                    request.status === "completed"
                      ? "success"
                      : request.status === "cancelled"
                        ? "secondary"
                        : "accent"
                  }
                  className="self-start px-3 py-1 text-xs uppercase"
                >
                  {request.status.replace("_", " ")}
                </Badge>
              </div>

              <Card className="p-3">
                <LeafletMap
                  center={[request.lat ?? 19.1136, request.lng ?? 72.8697]}
                  zoom={13}
                  partners={request.partner ? [request.partner] : []}
                  userPin={{
                    lat: request.lat ?? 19.1136,
                    lng: request.lng ?? 72.8697,
                    label: request.locationLabel,
                  }}
                  showRouteToFirstPartner
                  heightClass="h-[340px]"
                />
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Card>
                  <CardHeader>
                    <h2 className="text-base font-semibold text-foreground">
                      Location & ETA
                    </h2>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <p className="flex items-start gap-2 text-foreground font-medium">
                      <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                      {request.locationLabel}
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 text-accent" />
                      {request.etaMinutes > 0
                        ? `Partner arriving in ~${request.etaMinutes} mins`
                        : request.status === "arrived"
                          ? "Partner has arrived on site"
                          : "Dispatch closed"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h2 className="text-base font-semibold text-foreground">
                      Verified Responder
                    </h2>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {request.partner ? (
                      <>
                        <p className="flex items-center gap-2 font-semibold text-foreground">
                          <Truck className="h-4 w-4 text-accent" />
                          {request.partner.name} ({request.partner.businessName})
                        </p>
                        <p className="text-muted-foreground">
                          Crew Vehicle:{" "}
                          <span className="font-mono font-semibold text-foreground">
                            {request.partner.vehicleNumber}
                          </span>
                        </p>
                        <div className="flex gap-2 pt-1">
                          <a href={`tel:${request.customerPhone}`}>
                            <Button variant="outline" size="sm" className="gap-1.5">
                              <Phone className="h-3.5 w-3.5" />
                              Call Driver
                            </Button>
                          </a>
                          <a href={`tel:${request.partner.phone}`}>
                            <Button variant="accent" size="sm" className="gap-1.5">
                              <Phone className="h-3.5 w-3.5" />
                              Call Partner
                            </Button>
                          </a>
                        </div>
                      </>
                    ) : (
                      <p className="text-muted-foreground">
                        Assigning nearest responder...
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
