import { NextResponse } from "next/server";
import { getStore, sanitizeUser } from "@/lib/mock-store";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }
  if (sessionUser.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: Admin privileges required." },
      { status: 403 }
    );
  }

  const store = getStore();
  const activeRequests = store.requests.filter(
    (r) => r.status !== "completed" && r.status !== "cancelled"
  ).length;
  const totalGmvInr = store.requests
    .filter((r) => r.status !== "cancelled")
    .reduce((sum, r) => sum + r.estimatedPriceInr, 0);
  const onlinePartners = store.partners.filter((p) => p.isOnline).length;
  const pendingVerification = store.partners.filter(
    (p) => p.verificationStatus === "pending"
  ).length;

  return NextResponse.json({
    metrics: {
      totalRequests: store.requests.length,
      activeRequests,
      totalPartners: store.partners.length,
      onlinePartners,
      pendingVerification,
      totalVehicles: store.vehicles.length,
      totalUsers: store.users.length,
      diagnosesCount: store.diagnosesCount,
      totalGmvInr,
    },
    partners: store.partners,
    requests: store.requests,
    users: store.users.map(sanitizeUser),
  });
}
