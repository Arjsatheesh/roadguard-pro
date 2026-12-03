import { NextResponse } from "next/server";
import { updatePartner } from "@/lib/mock-store";
import { getSessionUser } from "@/lib/session";
import type { PartnerVerificationStatus, ServiceId } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      isOnline?: boolean;
      verificationStatus?: PartnerVerificationStatus;
      services?: ServiceId[];
    };

    if (body.verificationStatus) {
      const sessionUser = await getSessionUser();
      if (!sessionUser || sessionUser.role !== "admin") {
        return NextResponse.json(
          { error: "Admin authentication required to verify or suspend partners." },
          { status: 403 }
        );
      }
    }

    const updated = updatePartner(id, body);
    if (!updated) {
      return NextResponse.json(
        { error: "Partner not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ partner: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid partner update payload." },
      { status: 400 }
    );
  }
}
