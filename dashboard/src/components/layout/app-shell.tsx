import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ChartColumn,
  Clock,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import type { PublicUser } from "@/apis/auth.api";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { setAuthToken } from "@/lib/auth";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/time-entries", label: "Time entries", icon: Clock },
  { to: "/shifts", label: "Shifts", icon: CalendarDays },
  { to: "/reports", label: "Reports", icon: ChartColumn },
] as const;

type AppShellProps = {
  user: PublicUser;
  children: ReactNode;
};

/** Admin layout with sidebar navigation. Below lg the sidebar becomes an icon rail. */
export function AppShell({ user, children }: AppShellProps) {
  const navigate = useNavigate();

  async function onLogout() {
    setAuthToken(null);
    await navigate({ to: "/login" });
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className="flex h-full w-16 shrink-0 flex-col overflow-y-auto border-r border-border bg-card px-2 py-6 lg:w-56 lg:px-4">
        <p className="text-center text-sm font-semibold tracking-wide text-foreground lg:text-left">
          <span className="lg:hidden" aria-hidden>
            OK
          </span>
          <span className="sr-only lg:not-sr-only lg:inline">OrderKing</span>
        </p>
        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                className="flex items-center justify-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground lg:justify-start [&.active]:bg-primary [&.active]:text-primary-foreground"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 border-t border-border pt-4">
          <div className="sr-only lg:not-sr-only">
            <p className="truncate text-sm font-medium text-foreground">
              {user.name || user.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex flex-col items-center gap-2 lg:mt-3 lg:flex-row">
            <ThemeToggle />
            <IconButton
              className="lg:hidden"
              variant="outline"
              size="sm"
              label="Log out"
              icon={<LogOut className="size-4" />}
              onClick={() => {
                void onLogout();
              }}
            />
            <Button
              variant="outline"
              size="sm"
              className="hidden flex-1 lg:inline-flex"
              onClick={() => {
                void onLogout();
              }}
            >
              Log out
            </Button>
          </div>
        </div>
      </aside>
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
    </div>
  );
}
