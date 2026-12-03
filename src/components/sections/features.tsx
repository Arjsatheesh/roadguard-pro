import {
  ShieldCheck,
  Clock,
  Smartphone,
  IndianRupee,
  Star,
  Map,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CITY_ETAS = [
  { city: "Bengaluru", mins: 9, pct: 88 },
  { city: "Kochi", mins: 10, pct: 84 },
  { city: "Mumbai", mins: 11, pct: 80 },
  { city: "Trivandrum", mins: 12, pct: 76 },
];

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-28 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="accent" className="mb-3">
            Built for Indian Roads
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Why Drivers Trust RoadGuard Pro
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Designed for highways, metros, and real roadside emergencies.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {/* Featured Wide Card 1 (4 cols) */}
          <div className="lg:col-span-4 rounded-3xl border border-border bg-card p-7 shadow-sm flex flex-col justify-between gap-6 transition-all hover:border-accent/40 hover:shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Clock className="h-5 w-5" strokeWidth={2} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Lightning Fast Response
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                  Average response time under 15 minutes across major cities and
                  expressways, with live OpenStreetMap tracking and family share.
                </p>
              </div>
              <Badge variant="success" className="self-start">
                Avg 11 min ETA
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {CITY_ETAS.map((item) => (
                <div
                  key={item.city}
                  className="rounded-2xl border border-border bg-muted/40 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      {item.city}
                    </span>
                    <span className="font-bold text-accent">{item.mins}m</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlight Card 2 (2 cols) */}
          <div className="lg:col-span-2 rounded-3xl border border-accent/30 bg-gradient-to-br from-zinc-950 via-zinc-900 to-red-950/50 text-zinc-50 p-7 shadow-sm flex flex-col justify-between gap-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-white">
                <ShieldCheck className="h-5 w-5" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-bold mb-2">
                Verified Partners Only
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Every mechanic, tow operator, and recovery driver passes KYC
                checks, fleet inspection, and OTP job verification.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Fleet Rating</p>
                <p className="text-2xl font-extrabold">4.9 ★</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Start Check</p>
                <p className="text-sm font-semibold text-accent">4-Digit OTP</p>
              </div>
            </div>
          </div>

          {/* Row 2: 3 + 3 */}
          <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-7 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <IndianRupee className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Transparent Pricing
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No hidden highway surges. View your vehicle-adjusted estimate
              upfront before dispatching and pay via UPI, card, or cash after
              completion.
            </p>
          </div>

          <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-7 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Smartphone className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              One-Tap Everything + AI Triage
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Built for stressful moments: pick a saved vehicle from your
              Garage, run AI Breakdown Diagnosis, and share live tracking with
              family in one tap.
            </p>
          </div>

          {/* Row 3: 3 + 3 */}
          <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-7 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Map className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Pan-India & Kerala Highway Coverage
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Active recovery crews across Mumbai, Bengaluru, Delhi NCR, Pune,
              Hyderabad, Kochi, Thiruvananthapuram, and Kozhikode.
            </p>
          </div>

          <div className="lg:col-span-3 rounded-3xl border border-border bg-card p-7 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Star className="h-5 w-5" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Rated & Reviewed by Drivers
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Real ratings from real breakdowns keep quality high — admins
              monitor response quality and fleet verification continuously.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
