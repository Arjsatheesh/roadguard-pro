import { NextResponse } from "next/server";
import {
  addFamilyContact,
  deleteFamilyContact,
  getStore,
  toggleFamilyAutoShare,
} from "@/lib/mock-store";

export async function GET() {
  const store = getStore();
  return NextResponse.json({ contacts: store.familyContacts });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      relationship?: string;
      phone?: string;
      autoShareSos?: boolean;
    };

    if (!body.name || !body.phone) {
      return NextResponse.json(
        { error: "Contact name and phone number are required." },
        { status: 400 }
      );
    }

    const contact = addFamilyContact({
      name: body.name,
      relationship: body.relationship || "Family",
      phone: body.phone,
      autoShareSos: body.autoShareSos ?? true,
    });

    return NextResponse.json({
      contact,
      contacts: getStore().familyContacts,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid family contact payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json(
        { error: "Contact ID is required." },
        { status: 400 }
      );
    }
    const contacts = toggleFamilyAutoShare(body.id);
    return NextResponse.json({ contacts });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Contact ID is required." },
      { status: 400 }
    );
  }
  const contacts = deleteFamilyContact(id);
  return NextResponse.json({ contacts });
}
