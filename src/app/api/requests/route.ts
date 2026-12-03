import { NextResponse } from "next/server";
import { createHelpRequest, getStore } from "@/lib/mock-store";
import { getSessionUser } from "@/lib/session";
import { SERVICE_CATALOG, VEHICLE_MULTIPLIERS } from "@/lib/data";
import type { ServiceId, VehicleType } from "@/types";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ requests: store.requests });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      customerPhone?: string;
      serviceId?: ServiceId;
      vehicleType?: VehicleType;
      vehicleNumber?: string;
      locationLabel?: string;
      landmark?: string;
      lat?: number;
      lng?: number;
      notes?: string;
    };

    if (
      !body.customerName ||
      !body.customerPhone ||
      !body.serviceId ||
      !body.vehicleType ||
      !body.vehicleNumber ||
      !body.locationLabel
    ) {
      return NextResponse.json(
        { error: "Please complete all required emergency request fields." },
        { status: 400 }
      );
    }

    const validService = SERVICE_CATALOG.some((s) => s.id === body.serviceId);
    const validVehicle = Object.prototype.hasOwnProperty.call(
      VEHICLE_MULTIPLIERS,
      body.vehicleType
    );

    if (!validService || !validVehicle) {
      return NextResponse.json(
        { error: "Invalid service or vehicle type selected." },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const created = createHelpRequest({
      userId: user?.id,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      serviceId: body.serviceId,
      vehicleType: body.vehicleType,
      vehicleNumber: body.vehicleNumber,
      locationLabel: body.locationLabel,
      landmark: body.landmark,
      lat: body.lat,
      lng: body.lng,
      notes: body.notes,
    });

    return NextResponse.json({ request: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
