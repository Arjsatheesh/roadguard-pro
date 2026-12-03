import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyOtpLogin, type OtpChallenge } from "@/lib/mock-store";
import {
  OTP_COOKIE_NAME,
  setSessionCookies,
  verifyPayload,
} from "@/lib/session";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      code?: string;
      role?: UserRole;
    };

    if (!body.identifier || !body.code) {
      return NextResponse.json(
        { error: "Email/mobile and 6-digit OTP code are required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const cookieChallenge = verifyPayload<OtpChallenge>(
      cookieStore.get(OTP_COOKIE_NAME)?.value
    );

    const result = verifyOtpLogin(
      body.identifier,
      body.code,
      body.role,
      cookieChallenge
    );
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Invalid OTP code." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ user: result.user });
    setSessionCookies(response, result.user);
    response.cookies.set(OTP_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
