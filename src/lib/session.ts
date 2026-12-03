import { cookies } from "next/headers";
import type { UserAccount } from "@/types";
import { getStore, sanitizeUser } from "@/lib/mock-store";

export const SESSION_COOKIE_NAME = "rg_session_uid";

export async function getSessionUser(): Promise<UserAccount | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) return null;

  const store = getStore();
  const found = store.users.find((u) => u.id === userId);
  return found ? sanitizeUser(found) : null;
}
