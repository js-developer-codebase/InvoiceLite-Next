import { NextResponse } from "next/server";
import { connectDB } from "@/server/db";
import { Client } from "@/server/models/Client";
import { requireAuth } from "@/server/auth/requireAuth";

export const runtime = "nodejs";

export async function GET() {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const clients = await Client.find({ userId: auth.userId });
  return NextResponse.json(clients);
}

export async function POST(request: Request) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as { name?: string; email?: string; phone?: string; address?: string };
    const { name, email, phone, address } = body;
    if (!name) return NextResponse.json({ message: "Client name is required" }, { status: 400 });

    const client = await Client.create({
      userId: auth.userId,
      name,
      email,
      phone,
      address,
    });

    return NextResponse.json(client, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to create client" }, { status: 400 });
  }
}

