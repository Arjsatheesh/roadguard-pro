import { NextResponse } from "next/server";
import { createOtpChallenge } from "@/lib/mock-store";
import { OTP_COOKIE_NAME, signPayload } from "@/lib/session";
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
    if (result.error || !result.code || !result.challenge) {
      return NextResponse.json(
        { error: result.error ?? "Unable to send OTP." },
        { status: 404 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      maskedTarget: result.maskedTarget,
      demoOtp: result.code,
    });
    response.cookies.set(OTP_COOKIE_NAME, signPayload(result.challenge), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 5,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
