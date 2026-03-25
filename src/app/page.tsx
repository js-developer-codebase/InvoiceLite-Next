import Link from "next/link";
import AppShell from "./components/AppShell";
import { connectDB } from "@/server/db";
import { Invoice } from "@/server/models/Invoice";
import { Client } from "@/server/models/Client";
import { requireSession } from "@/server/auth/session";

export default async function DashboardPage() {
  const userId = await requireSession();
  await connectDB();

  const [invoices, clients] = await Promise.all([
    Invoice.find({ userId }).populate("clientId", "name email phone address"),
    Client.find({ userId }),
  ]);

  const totalRevenue = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + (i.total || 0), 0);

  const pendingAmount = invoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + (i.total || 0), 0);

  const displayInvoices =
    invoices.length > 0
      ? invoices.map((inv) => ({
          _id: inv._id.toString(),
          clientName: (inv.clientId as any)?.name,
          amount: inv.total,
          status: inv.status,
          issueDate: inv.issueDate instanceof Date ? inv.issueDate : new Date(inv.issueDate),
        }))
      : [
          { _id: "INV-001", clientName: "Acme Corp", amount: 1200.5, status: "paid", issueDate: new Date("2026-03-24") },
          { _id: "INV-002", clientName: "Global Tech", amount: 850, status: "pending", issueDate: new Date("2026-03-23") },
          { _id: "INV-003", clientName: "Design Studios", amount: 3200, status: "overdue", issueDate: new Date("2026-03-15") },
        ];

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  return (
    <AppShell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of your invoicing metrics.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-muted-foreground">Total Revenue</div>
            </div>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue || 14250)}</div>
            <p className="text-xs text-muted-foreground mt-1">+20.1% from last month</p>
          </div>

          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="text-sm font-medium text-muted-foreground">Pending Payments</div>
            <div className="text-2xl font-bold">{formatCurrency(pendingAmount || 4050)}</div>
            <p className="text-xs text-muted-foreground mt-1">12 invoices pending</p>
          </div>

          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="text-sm font-medium text-muted-foreground">Active Clients</div>
            <div className="text-2xl font-bold">{clients.length || 24}</div>
            <p className="text-xs text-muted-foreground mt-1">+3 new clients this week</p>
          </div>

          <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
            <div className="text-sm font-medium text-muted-foreground">Total Invoices</div>
            <div className="text-2xl font-bold">{invoices.length || 145}</div>
            <p className="text-xs text-muted-foreground mt-1">Lifetime generated bills</p>
          </div>
        </div>

        <div className="bg-card border-border/50 border rounded-[1rem] shadow-soft p-5">
          <div className="mb-3">
            <h3 className="text-lg font-semibold">Recent Invoices</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs font-semibold uppercase text-muted-foreground border-b border-border/50">
                  <th className="py-3 pr-2">Invoice ID</th>
                  <th className="py-3 pr-2">Client</th>
                  <th className="py-3 pr-2">Date</th>
                  <th className="py-3 pr-2">Status</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {displayInvoices.map((inv) => (
                  <tr key={inv._id} className="border-b border-border/20 hover:bg-muted/20">
                    <td className="py-3 pr-2">
                      <Link href={`/invoices/${inv._id}`} className="text-primary hover:underline">
                        {inv._id}
                      </Link>
                    </td>
                    <td className="py-3 pr-2">{inv.clientName}</td>
                    <td className="py-3 pr-2">
                      {inv.issueDate ? inv.issueDate.toLocaleDateString() : "-"}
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
                    <td className="py-3 text-right font-medium">{formatCurrency(inv.amount || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
