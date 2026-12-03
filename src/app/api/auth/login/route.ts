import { NextResponse } from "next/server";
import { authenticateUser } from "@/lib/mock-store";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      role?: UserRole;
    };

    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = authenticateUser(body.email, body.password, body.role);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email, password, or account role." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE_NAME, user.id, {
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
