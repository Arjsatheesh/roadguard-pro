"use client";

import dynamic from "next/dynamic";
import type { LeafletMapProps } from "@/components/map/leaflet-map-inner";

const DynamicLeafletMap = dynamic(
  () =>
    import("@/components/map/leaflet-map-inner").then(
      (mod) => mod.LeafletMapInner
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] w-full rounded-2xl border border-border bg-muted/50 flex items-center justify-center text-sm text-muted-foreground">
        Loading live OpenStreetMap coverage...
      </div>
    ),
  }
);

export function LeafletMap(props: LeafletMapProps) {
  return <DynamicLeafletMap {...props} />;
}
