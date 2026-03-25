"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "../components/AppShell";

type InvoiceRow = {
  _id: string;
  clientId?: { name?: string; email?: string; phone?: string; address?: string };
  status: "pending" | "paid" | "overdue" | string;
  total: number;
  issueDate?: string | Date;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | "Paid" | "Pending" | "Overdue">("All");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/invoices", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load invoices");
      const data = (await res.json()) as InvoiceRow[];
      setInvoices(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (filter === "All") return invoices;
    const normalizedStatus =
      filter === "Paid" ? "paid" : filter === "Pending" ? "pending" : "overdue";

    return invoices.filter((i) => (i.status || "").toString().toLowerCase() === normalizedStatus);
  }, [filter, invoices]);

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this invoice?")) return;
    setError(null);
    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE", credentials: "include" });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      setError(data?.message || "Failed to delete invoice");
      return;
    }
    await load();
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount || 0);

  return (
    <AppShell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-primary">Invoices</h2>
            <p className="text-muted-foreground mt-1">Manage and track your issued bills.</p>
          </div>
          <Link href="/invoices/new" className="inline-flex h-11 items-center px-5 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft hover:bg-primary/90">
            Create Invoice
          </Link>
        </div>

        <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
          <div className="flex flex-wrap gap-3 items-center mb-4">
            {(["All", "Paid", "Pending", "Overdue"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={[
                  "h-9 px-4 rounded-full text-sm font-medium border",
                  filter === s ? "bg-primary text-primary-foreground border-primary" : "bg-transparent text-muted-foreground border-border hover:bg-secondary hover:text-secondary-foreground",
                ].join(" ")}
              >
                {s}
              </button>
            ))}
          </div>

          {error && <div className="text-destructive text-sm mb-3">{error}</div>}

          {loading && invoices.length === 0 ? (
            <div className="text-muted-foreground">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="text-xs font-semibold uppercase text-muted-foreground border-b border-border/50">
                    <th className="py-3 pr-2">Invoice ID</th>
                    <th className="py-3 pr-2">Client</th>
                    <th className="py-3 pr-2">Date</th>
                    <th className="py-3 pr-2">Status</th>
                    <th className="py-3 text-right">Amount</th>
                    <th className="py-3 text-right pr-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted-foreground">
                        No invoices match the selected filter.
                      </td>
                    </tr>
                  )}
                  {filtered.map((inv) => (
                    <tr key={inv._id} className="border-b border-border/20 hover:bg-muted/20">
                      <td className="py-3 pr-2">
                        <Link href={`/invoices/${inv._id}`} className="text-primary hover:underline">
                          {inv._id}
                        </Link>
                      </td>
                      <td className="py-3 pr-2">{inv.clientId?.name || "Demo Client"}</td>
                      <td className="py-3 pr-2">
                        {inv.issueDate ? new Date(inv.issueDate).toLocaleDateString() : "-"}
                      </td>
                      <td className="py-3 pr-2 capitalize">
                        <span
                          className={[
                            "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                            inv.status === "paid"
                              ? "bg-green-500/10 text-green-700"
                              : inv.status === "pending"
                                ? "bg-muted/30 text-muted-foreground"
                                : "bg-red-500/10 text-red-700",
                          ].join(" ")}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-medium">{formatCurrency(inv.total)}</td>
                      <td className="py-3 text-right pr-2">
                        <div className="inline-flex gap-3">
                          <Link href={`/invoices/${inv._id}`} className="text-primary hover:underline text-sm">
                            View
                          </Link>
                          <button
                            className="text-destructive hover:text-destructive/80 text-sm"
                            onClick={() => onDelete(inv._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

