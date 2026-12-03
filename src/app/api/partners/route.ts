import { NextResponse } from "next/server";
import { getStore, registerPartner } from "@/lib/mock-store";
import type { ServiceId } from "@/types";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ partners: store.partners });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      businessName?: string;
      phone?: string;
      city?: string;
      vehicleNumber?: string;
      services?: ServiceId[];
    };

    if (
      !body.name ||
      !body.businessName ||
      !body.phone ||
      !body.city ||
      !body.vehicleNumber
    ) {
      return NextResponse.json(
        { error: "All partner onboarding fields are required." },
        { status: 400 }
      );
    }

    const partner = registerPartner({
      name: body.name,
      businessName: body.businessName,
      phone: body.phone,
      city: body.city,
      vehicleNumber: body.vehicleNumber,
      services: body.services ?? ["towing", "puncture"],
    });

    return NextResponse.json({ partner }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
