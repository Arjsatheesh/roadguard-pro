import { NextResponse } from "next/server";
import { verifyOtpLogin } from "@/lib/mock-store";
import { SESSION_COOKIE_NAME } from "@/lib/session";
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

    const result = verifyOtpLogin(body.identifier, body.code, body.role);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Invalid OTP code." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ user: result.user });
    response.cookies.set(SESSION_COOKIE_NAME, result.user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
