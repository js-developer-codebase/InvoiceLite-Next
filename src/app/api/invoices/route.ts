import { NextResponse } from "next/server";
import { connectDB } from "@/server/db";
import { Invoice } from "@/server/models/Invoice";
import { requireAuth } from "@/server/auth/requireAuth";
import { calculateTotals, determineStatus } from "@/server/invoices/utils";

export const runtime = "nodejs";

export async function GET() {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const invoices = await Invoice.find({ userId: auth.userId }).populate("clientId", "name email phone address");

  // Auto-update status to overdue if applicable.
  const updatedInvoices = await Promise.all(
    invoices.map(async (inv) => {
      const newStatus = determineStatus(inv.dueDate, inv.status);
      if (newStatus !== inv.status) {
        inv.status = newStatus as any;
        await inv.save();
      }
      return inv;
    })
  );

  return NextResponse.json(updatedInvoices);
}

export async function POST(request: Request) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      clientId?: string;
      items?: Array<{ name: string; quantity: number; price: number }>;
      tax?: number;
      status?: string;
      issueDate?: string;
      dueDate?: string;
    };

    const { clientId, items, tax: taxRate, status, issueDate, dueDate } = body;
    if (!clientId || !items || !dueDate) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const { subtotal, tax, total } = calculateTotals(items, taxRate || 0);
    const calculatedStatus = determineStatus(dueDate, status as any);

    const invoice = await Invoice.create({
      userId: auth.userId,
      clientId,
      items,
      subtotal,
      tax: taxRate || 0,
      total,
      status: calculatedStatus,
      issueDate: issueDate ? new Date(issueDate) : undefined,
      dueDate: new Date(dueDate),
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to create invoice" }, { status: 400 });
  }
}

