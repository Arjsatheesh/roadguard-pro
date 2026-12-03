"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "@/components/theme-provider";
import type { PartnerProfile } from "@/types";

export interface LeafletMapProps {
  center: [number, number];
  zoom?: number;
  viewTrigger?: number;
  partners?: PartnerProfile[];
  userPin?: { lat: number; lng: number; label: string } | null;
  showRouteToFirstPartner?: boolean;
  onSelectLocation?: (lat: number, lng: number) => void;
  heightClass?: string;
}

const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function findNearestPartner(
  partners: PartnerProfile[],
  lat: number,
  lng: number
): PartnerProfile | null {
  if (partners.length === 0) return null;
  let best = partners[0];
  let bestDist = Infinity;
  for (const partner of partners) {
    const dLat = partner.lat - lat;
    const dLng = partner.lng - lng;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      best = partner;
    }
  }
  return best;
}

export function LeafletMapInner({
  center,
  zoom = 11,
  viewTrigger = 0,
  partners = [],
  userPin = null,
  showRouteToFirstPartner = false,
  onSelectLocation,
  heightClass = "h-[400px]",
}: LeafletMapProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const partnerMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const lastViewRef = useRef<{
    lat: number;
    lng: number;
    zoom: number;
    trigger: number;
  }>({
    lat: center[0],
    lng: center[1],
    zoom,
    trigger: viewTrigger,
  });

  const [currentZoom, setCurrentZoom] = useState(zoom);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  const centerLat = center[0];
  const centerLng = center[1];

  // Initialize Leaflet map once with free OpenStreetMap tiles (no API key required)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      touchZoom: true,
      zoomControl: false,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (onSelectRef.current) {
        onSelectRef.current(
          Number(e.latlng.lat.toFixed(4)),
          Number(e.latlng.lng.toFixed(4))
        );
      }
    });

    map.on("zoomend", () => {
      setCurrentZoom(map.getZoom());
    });

    mapRef.current = map;
    overlayGroupRef.current = overlayGroup;
    const markers = partnerMarkersRef.current;

    return () => {
      map.remove();
      mapRef.current = null;
      overlayGroupRef.current = null;
      markers.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only fly when numeric center, zoom, or explicit viewTrigger changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const prev = lastViewRef.current;
    const changed =
      prev.lat !== centerLat ||
      prev.lng !== centerLng ||
      prev.zoom !== zoom ||
      prev.trigger !== viewTrigger;

    if (!changed) return;

    lastViewRef.current = {
      lat: centerLat,
      lng: centerLng,
      zoom,
      trigger: viewTrigger,
    };

    map.flyTo([centerLat, centerLng], zoom, {
      animate: true,
      duration: 0.75,
    });
  }, [centerLat, centerLng, zoom, viewTrigger]);

  // Smoothly update animated radar partner markers without closing open popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const existing = partnerMarkersRef.current;
    const activeIds = new Set(partners.map((p) => p.id));

    for (const [id, marker] of existing.entries()) {
      if (!activeIds.has(id)) {
        marker.remove();
        existing.delete(id);
      }
    }

    partners.forEach((partner) => {
      const color = partner.isOnline ? "#ef4444" : "#71717a";
      const popupHtml = `<div style="min-width:170px;font-family:system-ui,sans-serif;">
        <div style="font-weight:700;font-size:13px;color:#09090b;">${escapeHtml(partner.businessName)}</div>
        <div style="font-size:12px;color:#52525b;margin-top:2px;">${escapeHtml(partner.name)} • ★ ${partner.rating.toFixed(1)}</div>
        <div style="font-size:11px;color:#71717a;margin-top:4px;">${escapeHtml(partner.vehicleNumber)} • ETA ~${partner.etaMinutes}m</div>
        <div style="margin-top:6px;font-size:11px;font-weight:600;color:${partner.isOnline ? "#10b981" : "#71717a"};">
          ${partner.isOnline ? "● Online & Ready" : "○ Offline"}
        </div>
      </div>`;

      const existingMarker = existing.get(partner.id);
      if (existingMarker) {
        existingMarker.setLatLng([partner.lat, partner.lng]);
        existingMarker.setPopupContent(popupHtml);
        return;
      }

      const pulseRing = partner.isOnline
        ? `<span class="rg-radar-ring" style="position:absolute;inset:0;border-radius:9999px;background:rgba(239,68,68,0.45);"></span>`
        : "";

      const icon = L.divIcon({
        className: "rg-partner-marker",
        html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:32px;height:32px;">
          ${pulseRing}
          <div style="position:relative;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${color};color:#fff;border:2.5px solid #fff;box-shadow:0 4px 14px rgba(239,68,68,0.5);font-size:11px;font-weight:800;">RG</div>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([partner.lat, partner.lng], { icon });
      marker.bindPopup(popupHtml);
      marker.addTo(map);
      existing.set(partner.id, marker);
    });
  }, [partners]);

  // Sync glowing SOS pin and nearest-partner route polyline
  useEffect(() => {
    const overlayGroup = overlayGroupRef.current;
    if (!overlayGroup) return;
    overlayGroup.clearLayers();

    if (!userPin) return;

    const pinIcon = L.divIcon({
      className: "rg-user-marker",
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:40px;">
        <span class="rg-radar-ring" style="position:absolute;inset:2px;border-radius:9999px;border:2px solid #ef4444;background:rgba(239,68,68,0.24);"></span>
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#09090b;color:#fff;border:3px solid #ef4444;box-shadow:0 6px 18px rgba(9,9,11,0.6);font-size:10px;font-weight:800;">SOS</div>
      </div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    const pinMarker = L.marker([userPin.lat, userPin.lng], { icon: pinIcon });
    pinMarker.bindPopup(
      `<div style="font-family:system-ui,sans-serif;">
        <div style="font-weight:700;font-size:12px;color:#09090b;">Breakdown Pin</div>
        <div style="font-size:11px;color:#52525b;margin-top:2px;">${escapeHtml(userPin.label)}</div>
      </div>`
    );
    pinMarker.addTo(overlayGroup);

    if (showRouteToFirstPartner && partners.length > 0) {
      const nearest = findNearestPartner(partners, userPin.lat, userPin.lng);
      if (nearest) {
        L.polyline(
          [
            [nearest.lat, nearest.lng],
            [userPin.lat, userPin.lng],
          ],
          {
            color: "#ef4444",
            weight: 3.5,
            dashArray: "6, 8",
            opacity: 0.95,
          }
        ).addTo(overlayGroup);
      }
    }
  }, [partners, userPin, showRouteToFirstPartner]);

  function handleZoomIn() {
    mapRef.current?.zoomIn(2);
  }

  function handleZoomOut() {
    mapRef.current?.zoomOut(2);
  }

  function handlePresetZoom(targetZoom: number) {
    mapRef.current?.setZoom(targetZoom, { animate: true });
  }

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden ${heightClass} ${
        theme === "dark" ? "rg-osm-dark" : ""
      }`}
    >
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Accessible Zoom Controls Overlay */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5">
        <div className="flex flex-col rounded-xl border border-border bg-card/95 backdrop-blur shadow-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom in"
            aria-label="Zoom in"
            className="h-9 w-9 flex items-center justify-center text-lg font-bold text-foreground hover:bg-muted transition-colors border-b border-border"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom out"
            aria-label="Zoom out"
            className="h-9 w-9 flex items-center justify-center text-lg font-bold text-foreground hover:bg-muted transition-colors"
          >
            −
          </button>
        </div>

        <div className="rounded-xl border border-border bg-card/95 backdrop-blur shadow-md p-1 flex flex-col gap-1 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => handlePresetZoom(15)}
            className={`rounded-lg px-2 py-1 transition-colors ${
              currentZoom >= 14
                ? "bg-accent text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Street
          </button>
          <button
            type="button"
            onClick={() => handlePresetZoom(12)}
            className={`rounded-lg px-2 py-1 transition-colors ${
              currentZoom >= 10 && currentZoom < 14
                ? "bg-accent text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            City
          </button>
          <button
            type="button"
            onClick={() => handlePresetZoom(8)}
            className={`rounded-lg px-2 py-1 transition-colors ${
              currentZoom >= 7 && currentZoom < 10
                ? "bg-accent text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            State
          </button>
        </div>
      </div>
    </div>
  );
}
