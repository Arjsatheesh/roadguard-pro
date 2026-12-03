import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { UserAccount } from "@/types";
import { getStore, sanitizeUser } from "@/lib/mock-store";

export const SESSION_COOKIE_NAME = "rg_session_uid";
export const SESSION_DATA_COOKIE = "rg_session_data";
export const OTP_COOKIE_NAME = "rg_otp_token";

const SESSION_SECRET =
  process.env.AUTH_SECRET || "roadguard-pro-session-signing-key-v1";

export function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyPayload<T>(token: string | undefined): T | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    return JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;
  } catch {
    return null;
  }
}

export function setSessionCookies(
  response: NextResponse,
  user: UserAccount
): void {
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
  response.cookies.set(SESSION_COOKIE_NAME, user.id, cookieOpts);
  response.cookies.set(SESSION_DATA_COOKIE, signPayload(user), cookieOpts);
}

export function clearSessionCookies(response: NextResponse): void {
  const clearOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
  response.cookies.set(SESSION_COOKIE_NAME, "", clearOpts);
  response.cookies.set(SESSION_DATA_COOKIE, "", clearOpts);
}

export async function getSessionUser(): Promise<UserAccount | null> {
  const cookieStore = await cookies();
  const signedData = cookieStore.get(SESSION_DATA_COOKIE)?.value;
  const verified = verifyPayload<UserAccount>(signedData);
  if (verified?.id && verified?.role) {
    return verified;
  }

  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) return null;

  const store = getStore();
  const found = store.users.find((u) => u.id === userId);
  return found ? sanitizeUser(found) : null;
}
