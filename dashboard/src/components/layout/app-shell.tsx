import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

const nav = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/time-entries", label: "Time entries" },
  { to: "/shifts", label: "Shifts" },
  { to: "/reports", label: "Reports" },
] as const;

type AppShellProps = {
  children: ReactNode;
};

/** Simplified sidebar shell — same idea as br-clubs app-shell, smaller. */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-56 flex-col border-r border-slate-200 bg-white px-4 py-6">
        <p className="text-sm font-semibold tracking-wide text-slate-900">OrderKing</p>
        <nav className="mt-8 flex flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 [&.active]:bg-slate-900 [&.active]:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
