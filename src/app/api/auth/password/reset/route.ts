import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { resetPasswordWithOtp, type OtpChallenge } from "@/lib/mock-store";
import { OTP_COOKIE_NAME, verifyPayload } from "@/lib/session";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      code?: string;
      newPassword?: string;
      role?: UserRole;
    };

    if (!body.identifier || !body.code || !body.newPassword) {
      return NextResponse.json(
        { error: "Email/mobile, OTP code, and new password are required." },
        { status: 400 }
      );
    }

    if (body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const cookieChallenge = verifyPayload<OtpChallenge>(
      cookieStore.get(OTP_COOKIE_NAME)?.value
    );

    const result = resetPasswordWithOtp(
      body.identifier,
      body.code,
      body.newPassword,
      body.role,
      cookieChallenge
    );
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Unable to reset password." },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ ok: true, user: result.user });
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
