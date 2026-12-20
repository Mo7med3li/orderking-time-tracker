import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { PublicUser } from "@/apis/auth.api";
import { Button } from "@/components/button";
import { setAuthToken } from "@/lib/auth";

const nav = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/time-entries", label: "Time entries" },
  { to: "/shifts", label: "Shifts" },
  { to: "/reports", label: "Reports" },
] as const;

type AppShellProps = {
  user: PublicUser;
  children: ReactNode;
};

/** Admin layout with sidebar navigation. */
export function AppShell({ user, children }: AppShellProps) {
  const navigate = useNavigate();

  async function onLogout() {
    setAuthToken(null);
    await navigate({ to: "/login" });
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-56 flex-col border-r border-slate-200 bg-white px-4 py-6">
        <p className="text-sm font-semibold tracking-wide text-slate-900">OrderKing</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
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
        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="truncate text-sm font-medium text-slate-900">
            {user.name || user.email}
          </p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => {
              void onLogout();
            }}
          >
            Log out
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
