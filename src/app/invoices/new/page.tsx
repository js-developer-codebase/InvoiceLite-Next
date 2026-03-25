"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../../components/AppShell";

type ClientRow = { _id: string; name: string };
type ItemRow = { id: number; name: string; quantity: number; price: number };

export default function CreateInvoicePage() {
  const router = useRouter();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedClient, setSelectedClient] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [taxRate, setTaxRate] = useState(10);
  const [items, setItems] = useState<ItemRow[]>([{ id: 1, name: "", quantity: 1, price: 0 }]);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.quantity * i.price, 0), [items]);
  const tax = useMemo(() => subtotal * (taxRate / 100), [subtotal, taxRate]);
  const total = useMemo(() => subtotal + tax, [subtotal, tax]);

  const loadClients = async () => {
    const res = await fetch("/api/clients", { credentials: "include" });
    if (!res.ok) throw new Error("Failed to load clients");
    const data = (await res.json()) as Array<{ _id: string; name: string }>;
    setClients(data);
  };

  useEffect(() => {
    loadClients().catch((e) => setError(e?.message || "Failed to load clients"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!selectedClient) return setError("Please select a client");
      const validItems = items.filter((i) => i.name.trim() !== "" && i.price >= 0 && i.quantity >= 1);
      if (validItems.length === 0) return setError("Please add at least one valid line item");

      const payload = {
        clientId: selectedClient,
        items: validItems.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        tax: taxRate,
        status: "pending",
        issueDate,
        dueDate,
      };

      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(data?.message || "Failed to create invoice");
      }

      router.push("/invoices");
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount || 0);

  return (
    <AppShell>
      <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            type="button"
            className="h-10 w-10 rounded-full bg-secondary text-muted-foreground hover:bg-secondary/80"
          >
            ←
          </button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-primary">Create Invoice</h2>
            <p className="text-muted-foreground mt-1">Generate a new bill for your clients.</p>
          </div>
        </div>

        {error && <div className="text-destructive bg-destructive/10 p-3 rounded-xl">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-muted-foreground" htmlFor="client">
                  Client
                </label>
                <select
                  id="client"
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  required
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="" disabled>
                    Select a client...
                  </option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-muted-foreground" htmlFor="issueDate">
                  Issue Date
                </label>
                <input
                  id="issueDate"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  required
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-muted-foreground" htmlFor="dueDate">
                  Due Date
                </label>
                <input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="font-semibold">Line Items</h3>
              <button
                type="button"
                className="h-9 px-4 rounded-xl bg-secondary text-muted-foreground hover:bg-secondary/80"
                onClick={() => setItems((prev) => [...prev, { id: Date.now(), name: "", quantity: 1, price: 0 }])}
              >
                + Add Item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((it, idx) => (
                <div key={it.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div className="space-y-2 md:col-span-2">
                    <label className="block text-sm font-medium text-muted-foreground">Item Name</label>
                    <input
                      value={it.name}
                      onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, name: e.target.value } : x)))}
                      required
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-muted-foreground">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={it.quantity}
                      onChange={(e) => setItems((p) => p.map((x) => (x.id === it.id ? { ...x, quantity: parseInt(e.target.value) || 1 } : x)))}
                      required
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-muted-foreground">Price</label>
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={it.price}
                      onChange={(e) =>
                        setItems((p) => p.map((x) => (x.id === it.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))
                      }
                      required
                      className="flex h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    />
                  </div>

                  <div className="md:col-span-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setItems((p) => (p.length > 1 ? p.filter((x) => x.id !== it.id) : p))}
                      className="text-destructive hover:text-destructive/80 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-sm font-medium">Tax Rate (%)</span>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                    className="h-11 w-24 rounded-xl border border-input bg-background px-3 text-sm"
                    min={0}
                    step={0.1}
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Subtotal: <span className="text-foreground">{formatCurrency(subtotal)}</span>
                  <span className="mx-2">|</span>
                  Tax: <span className="text-foreground">{formatCurrency(tax)}</span>
                </div>
                <div className="text-xl font-bold">
                  Total Amount: <span className="text-primary">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => router.back()} className="h-11 px-5 rounded-xl bg-secondary text-muted-foreground hover:bg-secondary/80 font-medium">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 px-5 rounded-xl bg-primary text-primary-foreground font-medium shadow-soft disabled:opacity-70"
                >
                  {loading ? "Saving..." : "Save Invoice"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

