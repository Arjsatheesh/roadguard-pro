import { NextResponse } from "next/server";
import {
  addVehicle,
  deleteVehicle,
  getStore,
  setPrimaryVehicle,
} from "@/lib/mock-store";
import type { FuelType, VehicleType } from "@/types";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ vehicles: store.vehicles });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      nickname?: string;
      makeModel?: string;
      registrationNumber?: string;
      vehicleType?: VehicleType;
      fuelType?: FuelType;
      year?: string;
      isPrimary?: boolean;
    };

    if (!body.makeModel || !body.registrationNumber) {
      return NextResponse.json(
        { error: "Make/model and registration number are required." },
        { status: 400 }
      );
    }

    const vehicle = addVehicle({
      nickname: body.nickname || body.makeModel,
      makeModel: body.makeModel,
      registrationNumber: body.registrationNumber,
      vehicleType: body.vehicleType ?? "sedan",
      fuelType: body.fuelType ?? "petrol",
      year: body.year ?? "2023",
      isPrimary: body.isPrimary,
    });

    return NextResponse.json({
      vehicle,
      vehicles: getStore().vehicles,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid vehicle payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json(
        { error: "Vehicle ID is required." },
        { status: 400 }
      );
    }
    const vehicles = setPrimaryVehicle(body.id);
    return NextResponse.json({ vehicles });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Vehicle ID is required." },
      { status: 400 }
    );
  }
  const vehicles = deleteVehicle(id);
  return NextResponse.json({ vehicles });
}
