import { NextResponse } from "next/server";
import { connectDB } from "@/server/db";
import { Client } from "@/server/models/Client";
import { requireAuth } from "@/server/auth/requireAuth";

export const runtime = "nodejs";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const client = await Client.findById(id);
    if (!client) return NextResponse.json({ message: "Client not found" }, { status: 404 });
    if (client.userId.toString() !== auth.userId) {
      return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updated = await Client.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to update client" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const client = await Client.findById(id);
    if (!client) return NextResponse.json({ message: "Client not found" }, { status: 404 });
    if (client.userId.toString() !== auth.userId) {
      return NextResponse.json({ message: "Not authorized" }, { status: 401 });
    }

    await client.deleteOne();
    return NextResponse.json({ message: "Client removed" });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to delete client" }, { status: 500 });
  }
}

