"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AppShell from "../../components/AppShell";

type InvoiceDetail = {
  _id: string;
  clientId?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  items?: Array<{ name: string; quantity: number; price: number }>;
  subtotal?: number;
  tax?: number;
  total?: number;
  status?: string;
  issueDate?: string;
  dueDate?: string;
};

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/invoices/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Invoice not found");
      const data = (await res.json()) as InvoiceDetail;
      setInvoice(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load invoice");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount || 0);

  const displayDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

  const markPaid = async () => {
    if (!id) return;
    const res = await fetch(`/api/invoices/${id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid" }),
    });

    if (!res.ok) {
      setError("Failed to update invoice");
      return;
    }

    await load();
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="h-10 w-10 rounded-full bg-secondary text-muted-foreground hover:bg-secondary/80"
            >
              ←
            </button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-primary">
                Invoice #{invoice?._id || id}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm font-medium">
                Generated on {displayDate(invoice?.issueDate)}
              </p>
            </div>
          </div>
          {invoice?.status !== "paid" && (
            <button
              onClick={markPaid}
              disabled={loading}
              className="h-11 px-5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-medium shadow-soft disabled:opacity-70"
            >
              Mark as Paid
            </button>
          )}
        </div>

        {loading && !invoice ? (
          <div className="p-8 text-center text-muted-foreground">Loading invoice...</div>
        ) : error ? (
          <div className="p-8 text-center text-destructive">{error}</div>
        ) : invoice ? (
          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft overflow-hidden">
            <div className="p-6 border-b border-border/50 bg-muted/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Billed To</p>
                  <h3 className="text-xl font-bold">{invoice.clientId?.name || "Demo Client"}</h3>
                  <p className="text-sm text-muted-foreground mt-1 font-medium">Client ID: {invoice.clientId ? "(stored in DB)" : "Unknown"}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Invoice Details</p>
                  <p className="font-medium text-sm">Issue Date: {displayDate(invoice.issueDate)}</p>
                  <p className="font-medium text-sm mt-1">Due Date: {displayDate(invoice.dueDate)}</p>
                  <p className="font-semibold text-primary mt-3">
                    Amount Due: {formatCurrency(invoice.total || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="text-xs font-semibold uppercase text-muted-foreground border-b border-border/50">
                    <tr>
                      <th className="py-3 pl-2">Item Name</th>
                      <th className="py-3 pr-2 text-right">Qty</th>
                      <th className="py-3 pr-2 text-right">Rate</th>
                      <th className="py-3 pr-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {(invoice.items || []).length > 0 ? (
                      (invoice.items || []).map((item, idx) => (
                        <tr key={idx} className="hover:bg-muted/20">
                          <td className="py-3 pl-2 font-medium">{item.name}</td>
                          <td className="py-3 pr-2 text-right text-muted-foreground">{item.quantity}</td>
                          <td className="py-3 pr-2 text-right text-muted-foreground">{formatCurrency(item.price)}</td>
                          <td className="py-3 pr-2 text-right font-medium">
                            {formatCurrency(item.quantity * item.price)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-muted-foreground">
                          No line items available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-end">
                <div className="w-full max-w-sm space-y-3">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(invoice.subtotal ?? invoice.total ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatCurrency(invoice.tax ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold pt-4 border-t border-border/50">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(invoice.total || 0)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}

