import Link from "next/link";
import { SERVICE_CATALOG } from "@/lib/data";
import { ServiceIcon } from "@/components/service-icon";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export function Services() {
  return (
    <section id="services" className="py-20 sm:py-28 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="accent" className="mb-3">
            8 Core Roadside Services
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Complete Roadside Support
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From flat tires to fuel delivery — transparent pricing and instant
            dispatch when things go wrong.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICE_CATALOG.map((service) => (
            <Link
              key={service.id}
              href={`/get-help?service=${service.id}`}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-accent/10 hover:border-accent/40 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                    <ServiceIcon id={service.id} className="h-6 w-6" />
                  </div>
                  {service.popular && (
                    <Badge variant="secondary" className="text-[11px]">
                      Popular
                    </Badge>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {service.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="rounded-lg bg-accent/10 px-2.5 py-1 font-bold text-accent">
                  From ₹{service.basePriceInr}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {service.etaMinutes}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
