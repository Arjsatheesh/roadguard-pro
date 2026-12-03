import { MapPin, Search, Handshake, CheckCircle2 } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: MapPin,
    title: "Share Your Location",
    description:
      "Open the app or website and allow location access. We instantly know where you are.",
  },
  {
    step: "02",
    icon: Search,
    title: "Choose Your Service",
    description:
      "Select what you need — towing, puncture, fuel, battery, or driver. Tell us more if required.",
  },
  {
    step: "03",
    icon: Handshake,
    title: "Get Matched Instantly",
    description:
      "We connect you with the nearest verified partner. See ETA, ratings, and estimated cost.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Help Arrives Fast",
    description:
      "Track your helper live. Chat if needed. Pay securely after the service is completed.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Help in 4 Simple Steps
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Designed for stress-free emergencies. No complicated forms. No long waits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-accent/20 via-accent/40 to-accent/20" />

          {steps.map((item, index) => (
            <div key={item.step} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/25">
                <item.icon className="h-7 w-7" strokeWidth={2} />
              </div>
              <span className="mb-2 text-xs font-bold tracking-widest text-accent uppercase">
                Step {item.step}
              </span>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
