"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Clock,
  Shield,
  Zap,
  ChevronRight,
  Phone,
  Sparkles,
  Star,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const HERO_PREVIEWS = [
  {
    city: "Kochi, Kerala",
    corridor: "NH-66 Edappally Bypass",
    partner: "Arjun Menon",
    business: "Malabar Coast Recovery",
    vehicle: "KL-07-RG-5540",
    eta: 9,
    progress: 74,
    service: "Flatbed Towing",
    price: "₹1,499",
    otp: "6214",
  },
  {
    city: "Trivandrum, Kerala",
    corridor: "Technopark Phase III",
    partner: "Nikhil Thomas",
    business: "Travancore Highway Assist",
    vehicle: "KL-01-TH-2190",
    eta: 11,
    progress: 62,
    service: "Battery Jump Start",
    price: "₹499",
    otp: "3905",
  },
  {
    city: "Mumbai, MH",
    corridor: "Western Express Hwy",
    partner: "Rajesh Sharma",
    business: "Apex Highway Recovery",
    vehicle: "MH-02-RG-4821",
    eta: 8,
    progress: 80,
    service: "Puncture / Flat Tire",
    price: "₹460",
    otp: "4829",
  },
];

export function Hero() {
  const [previewIdx, setPreviewIdx] = useState(0);
  const preview = HERO_PREVIEWS[previewIdx];

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      {/* Background atmospheric glow */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-24 left-1/4 w-[650px] h-[650px] bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-primary/5 dark:bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="mb-6 flex justify-center lg:justify-start">
              <Badge variant="accent" className="px-4 py-1.5 text-xs sm:text-sm gap-1.5">
                <Zap className="h-3.5 w-3.5" />
                24/7 Roadside Assistance across India
              </Badge>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.08]">
              Never Get Stranded.
              <br />
              <span className="bg-gradient-to-r from-red-500 via-red-400 to-rose-500 bg-clip-text text-transparent">
                Help is One Tap Away.
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              RoadGuard Pro connects you to the nearest verified mechanics, tow
              trucks, fuel delivery and AI triage — in minutes, not hours.
            </p>

            {/* Primary CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Link href="/get-help" className="w-full sm:w-auto">
                <Button
                  variant="accent"
                  size="xl"
                  className="w-full sm:w-auto gap-2 shadow-lg shadow-accent/25"
                >
                  <Phone className="h-5 w-5" />
                  Get Help Now
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/diagnose" className="w-full sm:w-auto">
                <Button variant="outline" size="xl" className="w-full sm:w-auto gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  AI Breakdown Check
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                <span>Avg. response under 15 min</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                <span>Pan-India + Kerala coverage</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-accent" />
                <span>Verified partners only</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Glassmorphic Live Dispatch Preview */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-border/80 bg-card/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl shadow-primary/10 dark:shadow-black/40 animate-rg-fade-up">
              {/* Top City Switcher */}
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-border/70">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="rg-radar-ring absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Live Dispatch Preview
                  </span>
                </div>

                <div className="flex gap-1">
                  {HERO_PREVIEWS.map((item, idx) => (
                    <button
                      key={item.city}
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className={cn(
                        "rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors",
                        idx === previewIdx
                          ? "bg-accent text-white"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {item.city.split(",")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dispatch Summary */}
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {preview.corridor} • {preview.city}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-foreground">
                    {preview.service}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    ETA
                  </p>
                  <p className="text-2xl font-extrabold text-accent leading-none">
                    {preview.eta}m
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4 space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-600 to-rose-500 transition-all duration-500"
                    style={{ width: `${preview.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 text-foreground font-medium">
                    <Navigation className="h-3 w-3 text-accent" />
                    Crew en route
                  </span>
                  <span>Upfront est. {preview.price}</span>
                </div>
              </div>

              {/* Partner Info Card */}
              <div className="mt-5 rounded-2xl border border-border bg-muted/40 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-foreground">
                      {preview.partner}
                    </p>
                    <Badge variant="success" className="gap-0.5 text-[10px]">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      4.9
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {preview.business} •{" "}
                    <span className="font-mono">{preview.vehicle}</span>
                  </p>
                </div>
                <div className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-center">
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-accent" />
                    OTP
                  </p>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {preview.otp}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                <Link
                  href="/track/RG-2041"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Open Live Family Tracker →
                </Link>
                <Link href="/partner">
                  <Button variant="ghost" size="sm" className="text-xs">
                    Become a Partner
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
