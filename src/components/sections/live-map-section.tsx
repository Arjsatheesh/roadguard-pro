"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LocateFixed,
  MapPin,
  Navigation,
  Radio,
  Search,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LeafletMap } from "@/components/map/leaflet-map";
import { CITY_CENTERS, INITIAL_PARTNERS } from "@/lib/data";
import type { PartnerProfile } from "@/types";
import { cn } from "@/lib/utils";

interface SearchResult {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
}

export function LiveMapSection() {
  const [selectedCityId, setSelectedCityId] = useState("india");
  const [mapView, setMapView] = useState({
    lat: CITY_CENTERS[0].lat,
    lng: CITY_CENTERS[0].lng,
    zoom: CITY_CENTERS[0].zoom,
    trigger: 0,
  });
  const [partners, setPartners] = useState<PartnerProfile[]>(INITIAL_PARTNERS);
  const [droppedPin, setDroppedPin] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);

  // Hometown / locality search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Fetch live partners from API and animate markers smoothly without changing map center
  useEffect(() => {
    let cancelled = false;

    fetch("/api/partners")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.partners)) {
          setPartners(data.partners);
        }
      })
      .catch(() => {});

    const interval = setInterval(() => {
      setPartners((prev) =>
        prev.map((p) => {
          if (!p.isOnline) return p;
          const dLat = (Math.random() - 0.5) * 0.0018;
          const dLng = (Math.random() - 0.5) * 0.0018;
          return {
            ...p,
            lat: Number((p.lat + dLat).toFixed(4)),
            lng: Number((p.lng + dLng).toFixed(4)),
          };
        })
      );
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  function jumpToCity(cityId: string) {
    const city = CITY_CENTERS.find((c) => c.id === cityId);
    if (!city) return;
    setSelectedCityId(city.id);
    setSearchResults([]);
    setSearchMessage(null);
    setMapView((prev) => ({
      lat: city.lat,
      lng: city.lng,
      zoom: city.zoom,
      trigger: prev.trigger + 1,
    }));
  }

  function focusOnLocation(lat: number, lng: number, label: string, zoom = 14) {
    setSelectedCityId("");
    setDroppedPin({ lat, lng, label });
    setSearchResults([]);
    setSearchMessage(null);
    setMapView((prev) => ({
      lat,
      lng,
      zoom,
      trigger: prev.trigger + 1,
    }));
  }

  async function handleSearchPlace(e: React.FormEvent) {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    setIsSearching(true);
    setSearchMessage(null);
    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(query)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setSearchMessage(
          "Search service unavailable right now. Try clicking a city pill."
        );
        return;
      }
      const data = (await res.json()) as { results?: SearchResult[] };
      const results = data.results ?? [];
      if (!Array.isArray(results) || results.length === 0) {
        setSearchResults([]);
        setSearchMessage(
          `No places found for "${query}". Try adding district or state (e.g., "Kowdiar, Trivandrum").`
        );
        return;
      }

      setSearchResults(results);
      const top = results[0];
      focusOnLocation(
        Number(Number(top.lat).toFixed(4)),
        Number(Number(top.lon).toFixed(4)),
        top.display_name.split(",").slice(0, 2).join(", "),
        14
      );
    } catch {
      setSearchMessage("Could not search location right now.");
    } finally {
      setIsSearching(false);
    }
  }

  function handleLocateMe() {
    if (!("geolocation" in navigator)) {
      setSearchMessage("Browser GPS not available.");
      return;
    }
    setIsLocating(true);
    setSearchMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        focusOnLocation(lat, lng, "My Current GPS Location", 15);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setSearchMessage(
          "Location permission denied. Search your hometown above instead!"
        );
      },
      { timeout: 6000 }
    );
  }

  const onlineCount = partners.filter((p) => p.isOnline).length;

  return (
    <section id="live-map" className="py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div className="max-w-2xl">
            <Badge variant="accent" className="mb-3 gap-1.5">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Live OpenStreetMap Fleet Radar
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              See Verified Crews Near Your Hometown
            </h2>
            <p className="mt-3 text-base sm:text-lg text-muted-foreground">
              Search any locality (like Kowdiar, Kazhakootam, or Edappally),
              zoom freely with scroll/pinch or the Street/City buttons, and click
              to drop an SOS pin.
            </p>
          </div>
        </div>

        {/* Hometown Search + City Quick Jump Bar */}
        <div className="mb-4 flex flex-col gap-3">
          <form
            onSubmit={handleSearchPlace}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your hometown, street or area (e.g., Kowdiar Trivandrum, Varkala, Edappally)..."
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="accent"
                disabled={isSearching}
                className="shrink-0"
              >
                {isSearching ? "Searching..." : "Find Place"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleLocateMe}
                disabled={isLocating}
                className="shrink-0 gap-1.5"
              >
                <LocateFixed className="h-4 w-4 text-accent" />
                {isLocating ? "Locating..." : "My GPS"}
              </Button>
            </div>
          </form>

          {searchResults.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {searchResults.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() =>
                    focusOnLocation(
                      Number(Number(item.lat).toFixed(4)),
                      Number(Number(item.lon).toFixed(4)),
                      item.display_name.split(",").slice(0, 2).join(", "),
                      14
                    )
                  }
                  className="text-xs rounded-lg border border-border bg-card px-2.5 py-1.5 text-muted-foreground hover:text-foreground hover:border-accent/50 transition-colors"
                >
                  {item.display_name.split(",").slice(0, 3).join(", ")}
                </button>
              ))}
            </div>
          )}

          {searchMessage && (
            <p className="text-xs text-muted-foreground">{searchMessage}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {CITY_CENTERS.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => jumpToCity(city.id)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                  selectedCityId === city.id
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {city.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-3 sm:p-4 shadow-sm space-y-4">
          <LeafletMap
            center={[mapView.lat, mapView.lng]}
            zoom={mapView.zoom}
            viewTrigger={mapView.trigger}
            partners={partners}
            userPin={droppedPin}
            showRouteToFirstPartner={Boolean(droppedPin)}
            onSelectLocation={(lat, lng) =>
              setDroppedPin({
                lat,
                lng,
                label: `Pinned Spot (${lat}, ${lng})`,
              })
            }
            heightClass="h-[420px] sm:h-[480px]"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2 pb-1">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <span className="h-2.5 w-2.5 rounded-full bg-success animate-pulse" />
                {onlineCount} active crews online
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Navigation className="h-4 w-4 text-accent" />
                {droppedPin
                  ? `${droppedPin.label} (${droppedPin.lat}, ${droppedPin.lng})`
                  : "Scroll or use Street / City buttons to zoom, or click map to drop an SOS pin"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/diagnose">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Sparkles className="h-4 w-4 text-accent" />
                  Try AI Diagnosis
                </Button>
              </Link>
              <Link
                href={
                  droppedPin
                    ? `/get-help?lat=${droppedPin.lat}&lng=${droppedPin.lng}`
                    : "/get-help"
                }
              >
                <Button variant="accent" size="sm" className="gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {droppedPin ? "Dispatch Help to Pin" : "Request Help Now"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
