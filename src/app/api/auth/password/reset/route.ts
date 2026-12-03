import { NextResponse } from "next/server";
import { resetPasswordWithOtp } from "@/lib/mock-store";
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

    const result = resetPasswordWithOtp(
      body.identifier,
      body.code,
      body.newPassword,
      body.role
    );
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Unable to reset password." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, user: result.user });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
