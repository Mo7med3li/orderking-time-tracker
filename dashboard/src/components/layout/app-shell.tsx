import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { PublicUser } from "@/apis/auth.api";
import { Button } from "@/components/button";
import { ThemeToggle } from "@/components/theme-toggle";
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
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className="flex h-full w-56 shrink-0 flex-col overflow-y-auto border-r border-border bg-card px-4 py-6">
        <p className="text-sm font-semibold tracking-wide text-foreground">OrderKing</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground [&.active]:bg-primary [&.active]:text-primary-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-border pt-4">
          <p className="truncate text-sm font-medium text-foreground">
            {user.name || user.email}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                void onLogout();
              }}
            >
              Log out
            </Button>
          </div>
        </div>
      </aside>
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
