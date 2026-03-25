"use client";

import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Link from "next/link";

type ClientRow = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/clients", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load clients");
      const data = (await res.json()) as ClientRow[];
      setClients(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/clients", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      setError(data?.message || "Failed to add client");
      return;
    }

    setForm({ name: "", email: "", phone: "", address: "" });
    await load();
  };

  const onDelete = async (id: string) => {
    if (!window.confirm("Delete this client?")) return;
    setError(null);
    const res = await fetch(`/api/clients/${id}`, { method: "DELETE", credentials: "include" });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { message?: string } | null;
      setError(data?.message || "Failed to delete client");
      return;
    }
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-primary">Clients</h2>
            <p className="text-muted-foreground mt-1">Manage your customer database.</p>
          </div>
        </div>

        <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
          <h3 className="font-semibold mb-3">Add Client</h3>
          <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              required
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
            <input
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="rounded-xl border border-input bg-background h-11 px-3 text-sm"
            />
            <div className="md:col-span-2 flex gap-3 items-center">
              <button
                type="submit"
                className="h-11 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-70 px-5"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Client"}
              </button>
              {error && <div className="text-sm text-destructive">{error}</div>}
            </div>
          </form>
        </div>

        <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
          <h3 className="font-semibold mb-3">All Clients</h3>
          {loading && clients.length === 0 ? (
            <div className="text-muted-foreground">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="text-xs font-semibold uppercase text-muted-foreground border-b border-border/50">
                    <th className="py-3 pr-2">Name</th>
                    <th className="py-3 pr-2">Email</th>
                    <th className="py-3 pr-2">Phone</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => (
                    <tr key={c._id} className="border-b border-border/20 hover:bg-muted/20">
                      <td className="py-3 pr-2 font-medium">{c.name}</td>
                      <td className="py-3 pr-2 text-muted-foreground">{c.email || "-"}</td>
                      <td className="py-3 pr-2 text-muted-foreground">{c.phone || "-"}</td>
                      <td className="py-3 text-right">
                        <button
                          className="text-destructive hover:text-destructive/80 px-3 py-1 rounded-md"
                          onClick={() => onDelete(c._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {clients.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        No clients yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4 text-sm text-muted-foreground">
            Want to create invoice?{" "}
            <Link href="/invoices/new" className="text-primary hover:underline">
              Create Invoice
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

