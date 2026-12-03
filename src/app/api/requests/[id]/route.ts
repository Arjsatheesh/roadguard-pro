import { NextResponse } from "next/server";
import { advanceHelpRequestStatus, getStore } from "@/lib/mock-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getStore();
  const found = store.requests.find((r) => r.id === id);

  if (!found) {
    return NextResponse.json(
      { error: "Help request not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ request: found });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { action?: "advance" | "cancel" };
    const action = body.action === "cancel" ? "cancel" : "advance";

    const updated = advanceHelpRequestStatus(id, action);
    if (!updated) {
      return NextResponse.json(
        { error: "Help request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ request: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
