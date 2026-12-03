"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, Map, Phone, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileSosDock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile quick actions"
      className="md:hidden fixed bottom-3 inset-x-3 z-50 rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl shadow-2xl px-2 py-1.5"
    >
      <div className="grid grid-cols-4 items-center gap-1">
        <Link
          href="/#live-map"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
            pathname === "/"
              ? "text-accent"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Map className="h-4 w-4" />
          <span>Map</span>
        </Link>

        <Link
          href="/diagnose"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
            pathname === "/diagnose"
              ? "text-accent"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Check</span>
        </Link>

        <Link
          href="/get-help"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold bg-accent text-white shadow-md shadow-accent/30 transition-transform active:scale-95"
          )}
        >
          <Phone className="h-4 w-4" />
          <span>SOS Help</span>
        </Link>

        <Link
          href="/garage"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
            pathname === "/garage"
              ? "text-accent"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Car className="h-4 w-4" />
          <span>Garage</span>
        </Link>
      </div>
    </nav>
  );
}
