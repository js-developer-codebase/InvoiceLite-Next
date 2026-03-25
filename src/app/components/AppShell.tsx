import Link from "next/link";
import LogoutButton from "@/app/components/LogoutButton";
import type { ReactNode } from "react";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground overflow-hidden font-sans">
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col flex-shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <h1 className="text-xl font-bold tracking-tight text-primary">InvoiceLite</h1>
        </div>
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          <Link href="/" className="block px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-secondary-foreground">
            Dashboard
          </Link>
          <Link href="/clients" className="block px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-secondary-foreground">
            Clients
          </Link>
          <Link href="/invoices" className="block px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-secondary-foreground">
            Invoices
          </Link>
          <Link href="/invoices/new" className="block px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-secondary-foreground">
            New Invoice
          </Link>
        </nav>
      </aside>

      <div className="flex flex-col flex-1 overflow-hidden relative">
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="md:hidden text-lg font-bold text-primary">InvoiceLite</span>
          </div>
          <LogoutButton />
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-muted/30">{children}</main>
      </div>
    </div>
  );
}

