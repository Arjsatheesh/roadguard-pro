import { NextResponse } from "next/server";
import { diagnoseBreakdown } from "@/lib/ai-diagnosis";
import { getStore, saveStore } from "@/lib/mock-store";
import type { FuelType, VehicleType } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      symptoms?: string;
      warningLight?: string;
      vehicleType?: VehicleType;
      fuelType?: FuelType;
    };

    if (!body.symptoms || body.symptoms.trim().length < 3) {
      return NextResponse.json(
        { error: "Please describe the breakdown symptoms (at least 3 characters)." },
        { status: 400 }
      );
    }

    const result = await diagnoseBreakdown({
      symptoms: body.symptoms,
      warningLight: body.warningLight,
      vehicleType: body.vehicleType ?? "sedan",
      fuelType: body.fuelType ?? "petrol",
    });

    const store = getStore();
    store.diagnosesCount += 1;
    saveStore();

    return NextResponse.json({ diagnosis: result });
  } catch {
    return NextResponse.json(
      { error: "Unable to analyze symptoms right now." },
      { status: 400 }
    );
  }
}
