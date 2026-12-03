import { NextResponse } from "next/server";
import { createOtpChallenge } from "@/lib/mock-store";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      role?: UserRole;
    };

    if (!body.identifier || body.identifier.trim().length < 3) {
      return NextResponse.json(
        { error: "Enter your registered email or mobile number." },
        { status: 400 }
      );
    }

    const result = createOtpChallenge(body.identifier, "login", body.role);
    if (result.error || !result.code) {
      return NextResponse.json(
        { error: result.error ?? "Unable to send OTP." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      maskedTarget: result.maskedTarget,
      demoOtp: result.code,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
