import { NextResponse } from "next/server";
import { registerUser } from "@/lib/mock-store";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: UserRole;
      city?: string;
      vehicleNumber?: string;
    };

    if (!body.name || !body.email || !body.phone || !body.password) {
      return NextResponse.json(
        { error: "Name, email, phone, and password are required." },
        { status: 400 }
      );
    }

    if (body.password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const role: UserRole = body.role === "partner" ? "partner" : "driver";
    const result = registerUser({
      name: body.name,
      email: body.email,
      phone: body.phone,
      password: body.password,
      role,
      city: body.city,
      vehicleNumber: body.vehicleNumber,
    });

    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Unable to create account." },
        { status: 409 }
      );
    }

    const response = NextResponse.json({ user: result.user }, { status: 201 });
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
