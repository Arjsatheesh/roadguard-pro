"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { VEHICLE_MULTIPLIERS } from "@/lib/data";
import type { DiagnosisResult, FuelType, VehicleType } from "@/types";
import { cn } from "@/lib/utils";

const SYMPTOM_PRESETS = [
  "Clicking sound when turning key, headlights look dim, car won't crank",
  "White steam coming from under the hood and temperature gauge is in red",
  "Rear tire went flat with a loud hissing sound on the highway",
  "Engine sputtered and stalled after fuel warning light came on",
  "Smart key locked inside the car cabin and doors auto-locked",
];

const WARNING_LIGHTS = [
  "None / Not sure",
  "Check Engine",
  "Battery / Charging",
  "Engine Temperature (Red)",
  "TPMS (Tire Pressure)",
  "ABS / Brake Warning",
];

export function AiDiagnosePanel() {
  const [symptoms, setSymptoms] = useState("");
  const [warningLight, setWarningLight] = useState(WARNING_LIGHTS[0]);
  const [vehicleType, setVehicleType] = useState<VehicleType>("sedan");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          warningLight:
            warningLight === "None / Not sure" ? undefined : warningLight,
          vehicleType,
          fuelType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to run AI diagnosis.");
        return;
      }
      setResult(data.diagnosis);
    } catch {
      setError("Network error while running AI diagnosis.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-5xl space-y-8">
      <div className="max-w-2xl">
        <Badge variant="accent" className="mb-3 gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          AI Breakdown Triage
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Instant AI Breakdown Diagnosis
        </h1>
        <p className="mt-2 text-muted-foreground text-base">
          Not sure whether you need a jump start, minor repair, or flatbed tow?
          Describe what happened for instant safety advice and the right dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input Form */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Bot className="h-5 w-5 text-accent" />
              Describe What You See or Hear
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Quick Symptom Examples
                </p>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOM_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSymptoms(preset)}
                      className="text-left text-xs rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors"
                    >
                      {preset.slice(0, 44)}...
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Symptoms *
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  rows={4}
                  required
                  placeholder="Example: Car makes a rapid clicking noise when turning the ignition key, and the dashboard lights flicker..."
                  className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Dashboard Light
                  </label>
                  <select
                    value={warningLight}
                    onChange={(e) => setWarningLight(e.target.value)}
                    className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground"
                  >
                    {WARNING_LIGHTS.map((light) => (
                      <option key={light} value={light}>
                        {light}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) =>
                      setVehicleType(e.target.value as VehicleType)
                    }
                    className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground"
                  >
                    {(
                      Object.entries(VEHICLE_MULTIPLIERS) as [
                        VehicleType,
                        { label: string; factor: number },
                      ][]
                    ).map(([key, info]) => (
                      <option key={key} value={key}>
                        {info.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Fuel Type
                  </label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground uppercase"
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="ev">Electric (EV)</option>
                    <option value="cng">CNG</option>
                  </select>
                </div>
              </div>

              {error && (
                <p className="text-xs text-destructive font-medium">{error}</p>
              )}

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full sm:w-auto gap-2"
                disabled={isAnalyzing}
              >
                <Sparkles className="h-4 w-4" />
                {isAnalyzing ? "Analyzing Symptoms..." : "Run AI Diagnosis"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result Panel */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-lg font-semibold text-foreground">
              Triage Assessment
            </h2>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground space-y-2">
                <Wrench className="h-8 w-8 text-accent/70 mx-auto" />
                <p>
                  Enter your symptoms on the left to get an instant diagnosis,
                  safety checklist, and upfront service recommendation.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={
                      result.urgency === "critical"
                        ? "default"
                        : result.urgency === "moderate"
                          ? "accent"
                          : "success"
                    }
                    className={cn(
                      "uppercase",
                      result.urgency === "critical" &&
                        "bg-destructive text-white"
                    )}
                  >
                    {result.urgency} urgency
                  </Badge>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {result.source === "gemini"
                      ? "Powered by Gemini"
                      : "RoadGuard Triage Engine"}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Likely Cause</p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {result.likelyCause}
                  </p>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 rounded-xl p-3 text-xs font-semibold",
                    result.safeToDrive
                      ? "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  {result.safeToDrive ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {result.safeToDrive
                      ? "Proceed carefully to nearest workshop."
                      : "Do NOT continue driving — request roadside help."}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-accent" />
                    Immediate Safety Steps
                  </p>
                  <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4">
                    {result.immediateSafetySteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>

                {result.diyChecks.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1.5">
                      Quick Checks While Waiting
                    </p>
                    <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4">
                      {result.diyChecks.map((check) => (
                        <li key={check}>{check}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-3 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Recommended Service
                      </p>
                      <p className="font-bold text-foreground">
                        {result.recommendedServiceTitle}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-accent">
                      ₹{result.estimatedCostInr}
                    </span>
                  </div>

                  <Link
                    href={`/get-help?service=${result.recommendedServiceId}&vehicleType=${vehicleType}`}
                    className="block"
                  >
                    <Button variant="accent" className="w-full gap-2">
                      Dispatch {result.recommendedServiceTitle}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
