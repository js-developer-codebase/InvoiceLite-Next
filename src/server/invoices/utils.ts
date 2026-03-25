import type { InvoiceItem, InvoiceStatus } from "@/server/models/Invoice";

export function calculateTotals(items: InvoiceItem[], taxRate = 0) {
  const subtotal = items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

export function determineStatus(dueDate: string | Date, status?: InvoiceStatus) {
  if (status === "paid") return "paid";
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  if (due.getTime() < new Date().getTime()) return "overdue";
  return status || "pending";
}

