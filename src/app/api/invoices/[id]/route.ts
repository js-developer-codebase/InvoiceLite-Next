import { NextResponse } from "next/server";
import { connectDB } from "@/server/db";
import { Invoice } from "@/server/models/Invoice";
import { requireAuth } from "@/server/auth/requireAuth";
import { calculateTotals, determineStatus } from "@/server/invoices/utils";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const invoice = await Invoice.findById(id).populate("clientId", "name email phone address");
    if (!invoice) return NextResponse.json({ message: "Invoice not found" }, { status: 404 });

    if (invoice.userId.toString() !== auth.userId) return NextResponse.json({ message: "Not authorized" }, { status: 401 });

    const newStatus = determineStatus(invoice.dueDate, invoice.status as any);
    if (newStatus !== invoice.status) {
      invoice.status = newStatus as any;
      await invoice.save();
    }

    return NextResponse.json(invoice);
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to fetch invoice" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
    if (invoice.userId.toString() !== auth.userId) return NextResponse.json({ message: "Not authorized" }, { status: 401 });

    const updates = (await request.json()) as Partial<{
      clientId: string;
      items: Array<{ name: string; quantity: number; price: number }>;
      tax: number;
      status: string;
      issueDate: string;
      dueDate: string;
    }>;

    const nextUpdates: any = { ...updates };

    // Recalculate totals if items or tax changed.
    if (updates.items || updates.tax !== undefined) {
      const items = updates.items || invoice.items;
      const taxRate = updates.tax !== undefined ? updates.tax : invoice.tax;
      const { subtotal, tax, total } = calculateTotals(items, taxRate);
      nextUpdates.subtotal = subtotal;
      nextUpdates.tax = tax;
      nextUpdates.total = total;
    }

    // Recalculate status if dueDate or status changed.
    if (updates.dueDate || updates.status) {
      nextUpdates.status = determineStatus(updates.dueDate || invoice.dueDate, updates.status || (invoice.status as any)) as any;
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(id, nextUpdates, { new: true, runValidators: true });
    return NextResponse.json(updatedInvoice);
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to update invoice" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
    if (invoice.userId.toString() !== auth.userId) return NextResponse.json({ message: "Not authorized" }, { status: 401 });

    await invoice.deleteOne();
    return NextResponse.json({ message: "Invoice removed" });
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Failed to delete invoice" }, { status: 500 });
  }
}

