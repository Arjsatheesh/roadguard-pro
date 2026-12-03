import { SERVICE_CATALOG, calculateEstimate } from "@/lib/data";
import type {
  DiagnosisResult,
  DiagnosisUrgency,
  FuelType,
  ServiceId,
  VehicleType,
} from "@/types";

interface TriageRule {
  keywords: string[];
  likelyCause: string;
  urgency: DiagnosisUrgency;
  safeToDrive: boolean;
  serviceId: ServiceId;
  immediateSafetySteps: string[];
  diyChecks: string[];
}

const TRIAGE_RULES: TriageRule[] = [
  {
    keywords: [
      "smoke",
      "overheat",
      "steam",
      "temperature",
      "radiator",
      "coolant",
      "burning",
      "fire",
    ],
    likelyCause:
      "Engine overheating, coolant leak, or radiator fan failure.",
    urgency: "critical",
    safeToDrive: false,
    serviceId: "towing",
    immediateSafetySteps: [
      "Pull over immediately to the shoulder and switch off the engine.",
      "Do NOT open the radiator or coolant cap while hot — pressurized steam can burn.",
      "Turn on hazard lights and place a warning triangle behind your vehicle.",
    ],
    diyChecks: [
      "Wait 20 minutes before checking if the coolant reservoir is visibly empty.",
      "Look under the front bumper for green, pink, or bright puddles.",
    ],
  },
  {
    keywords: [
      "click",
      "crank",
      "dead",
      "battery",
      "dim",
      "starter",
      "jump",
      "alternator",
      "lights",
    ],
    likelyCause:
      "Discharged 12V battery, corroded terminal clamp, or weak alternator.",
    urgency: "moderate",
    safeToDrive: false,
    serviceId: "battery",
    immediateSafetySteps: [
      "Keep hazard lights on and turn off AC, infotainment, and headlights.",
      "Stay inside with seatbelt buckled if stopped on a fast highway.",
    ],
    diyChecks: [
      "Check if the cabin dome light turns on weakly (sign of low 12V charge).",
      "Ensure gear selector is firmly in Park (P) or Neutral (N) before cranking.",
    ],
  },
  {
    keywords: [
      "tire",
      "tyre",
      "flat",
      "puncture",
      "air",
      "burst",
      "wobble",
      "rim",
      "wheel",
    ],
    likelyCause:
      "Tire puncture, sidewall cut, or valve stem air leak.",
    urgency: "moderate",
    safeToDrive: false,
    serviceId: "puncture",
    immediateSafetySteps: [
      "Do not brake hard — ease off the accelerator and steer smoothly to flat ground.",
      "Avoid driving on a flat rim, which can destroy the alloy wheel and suspension.",
    ],
    diyChecks: [
      "Inspect if the puncture is on the tread (repairable) vs. sidewall (needs spare/tow).",
      "Check if your boot has the inflated spare wheel, jack, and wheel spanner.",
    ],
  },
  {
    keywords: [
      "fuel",
      "petrol",
      "diesel",
      "empty",
      "gas",
      "sputter",
      "stalled",
      "tank",
    ],
    likelyCause:
      "Fuel starvation / empty tank or inaccurate fuel gauge reading.",
    urgency: "low",
    safeToDrive: false,
    serviceId: "fuel",
    immediateSafetySteps: [
      "Coast safely to the left shoulder while you still have steering assist.",
      "Switch on hazard lights; avoid repeatedly cranking the fuel pump dry.",
    ],
    diyChecks: [
      "Confirm whether your vehicle uses Petrol or Diesel before ordering delivery.",
      "Verify the fuel lid release lever opens cleanly.",
    ],
  },
  {
    keywords: [
      "key",
      "locked",
      "lockout",
      "door",
      "fob",
      "immobilizer",
      "boot",
    ],
    likelyCause:
      "Keys locked inside cabin or dead smart key fob transponder battery.",
    urgency: "low",
    safeToDrive: false,
    serviceId: "lockout",
    immediateSafetySteps: [
      "Do not force windows or pry door frames — this damages weather seals and airbags.",
      "Wait in a well-lit area near your vehicle until the specialist arrives.",
    ],
    diyChecks: [
      "Check if your smart key fob has a hidden physical mechanical blade inside.",
      "Hold the fob directly against the Push-to-Start button if the fob battery is low.",
    ],
  },
  {
    keywords: [
      "brake",
      "grinding",
      "oil",
      "accident",
      "collision",
      "clutch",
      "gear",
      "transmission",
    ],
    likelyCause:
      "Critical drivetrain, clutch, hydraulic brake, or oil pressure fault.",
    urgency: "critical",
    safeToDrive: false,
    serviceId: "towing",
    immediateSafetySteps: [
      "Do not attempt to drive — brake or transmission failure can cause loss of control.",
      "Move passengers off the carriageway behind a guardrail if on an expressway.",
    ],
    diyChecks: [
      "Note any red warning icons on the instrument cluster to share with the tow operator.",
    ],
  },
];

export function diagnoseBreakdownLocal(input: {
  symptoms: string;
  warningLight?: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
}): DiagnosisResult {
  const combined = `${input.symptoms} ${input.warningLight ?? ""}`.toLowerCase();

  const matchedRule = TRIAGE_RULES.find((rule) =>
    rule.keywords.some((kw) => combined.includes(kw))
  );

  const fallbackRule: TriageRule = {
    keywords: [],
    likelyCause:
      "Electrical sensor fault, belt slip, or minor mechanical issue requiring inspection.",
    urgency: "moderate",
    safeToDrive: false,
    serviceId: "repairs",
    immediateSafetySteps: [
      "Park safely away from moving traffic with hazard lights enabled.",
      "Keep your vehicle registration and Start OTP ready for the technician.",
    ],
    diyChecks: [
      "Note whether the engine cranks normally or stalls after starting.",
      "Check for any warning symbols on the dashboard.",
    ],
  };

  const rule = matchedRule ?? fallbackRule;
  const service =
    SERVICE_CATALOG.find((s) => s.id === rule.serviceId) ?? SERVICE_CATALOG[0];

  const evNote =
    input.fuelType === "ev" && rule.serviceId === "fuel"
      ? "EV detected: flatbed towing to the nearest DC fast charger is recommended."
      : null;

  const finalServiceId: ServiceId =
    input.fuelType === "ev" && rule.serviceId === "fuel"
      ? "towing"
      : rule.serviceId;
  const finalService =
    SERVICE_CATALOG.find((s) => s.id === finalServiceId) ?? service;

  return {
    symptomSummary: input.symptoms.trim(),
    likelyCause: evNote ?? rule.likelyCause,
    urgency: rule.urgency,
    safeToDrive: rule.safeToDrive,
    recommendedServiceId: finalService.id,
    recommendedServiceTitle: finalService.title,
    estimatedCostInr: calculateEstimate(finalService.id, input.vehicleType),
    immediateSafetySteps: rule.immediateSafetySteps,
    diyChecks: rule.diyChecks,
    source: "local-engine",
  };
}

export async function diagnoseBreakdown(input: {
  symptoms: string;
  warningLight?: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
}): Promise<DiagnosisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return diagnoseBreakdownLocal(input);
  }

  try {
    const prompt = [
      "You are RoadGuard Pro's roadside breakdown triage assistant for Indian roads.",
      `Vehicle: ${input.vehicleType}, Fuel: ${input.fuelType}.`,
      `Dashboard Warning Light: ${input.warningLight || "None reported"}.`,
      `Driver Symptoms: ${input.symptoms}.`,
      "Respond ONLY with valid JSON matching this schema:",
      "{",
      '  "likelyCause": string,',
      '  "urgency": "critical" | "moderate" | "low",',
      '  "safeToDrive": boolean,',
      '  "recommendedServiceId": "towing" | "puncture" | "battery" | "fuel" | "lockout" | "repairs" | "rental" | "driver",',
      '  "immediateSafetySteps": string[],',
      '  "diyChecks": string[]',
      "}",
    ].join("\n");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      }
    );

    if (!res.ok) {
      return diagnoseBreakdownLocal(input);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return diagnoseBreakdownLocal(input);
    }

    const parsed = JSON.parse(rawText) as {
      likelyCause?: string;
      urgency?: DiagnosisUrgency;
      safeToDrive?: boolean;
      recommendedServiceId?: ServiceId;
      immediateSafetySteps?: string[];
      diyChecks?: string[];
    };

    const matchedService = SERVICE_CATALOG.find(
      (s) => s.id === parsed.recommendedServiceId
    );
    if (!matchedService || !parsed.likelyCause) {
      return diagnoseBreakdownLocal(input);
    }

    return {
      symptomSummary: input.symptoms.trim(),
      likelyCause: parsed.likelyCause,
      urgency:
        parsed.urgency === "critical" ||
        parsed.urgency === "moderate" ||
        parsed.urgency === "low"
          ? parsed.urgency
          : "moderate",
      safeToDrive: Boolean(parsed.safeToDrive),
      recommendedServiceId: matchedService.id,
      recommendedServiceTitle: matchedService.title,
      estimatedCostInr: calculateEstimate(matchedService.id, input.vehicleType),
      immediateSafetySteps: Array.isArray(parsed.immediateSafetySteps)
        ? parsed.immediateSafetySteps.slice(0, 4)
        : ["Pull over safely and turn on hazard lights."],
      diyChecks: Array.isArray(parsed.diyChecks)
        ? parsed.diyChecks.slice(0, 3)
        : [],
      source: "gemini",
    };
  } catch {
    return diagnoseBreakdownLocal(input);
  }
}
