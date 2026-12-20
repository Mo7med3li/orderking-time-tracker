import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import axios from "axios";
import { ShieldCheck } from "lucide-react";
import { loginApi } from "@/apis/auth.api";
import { Card } from "@/components/card";
import { LoginForm } from "@/components/login/forms/login-form";
import type { LoginFormValues } from "@/components/login/schema/login-form.schema";
import { ThemeToggle } from "@/components/theme-toggle";
import { isAdmin, setAuthToken } from "@/lib/auth";

function loginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim()) return message;
    if (!error.response) {
      return "Could not reach the server. Check that the API is running.";
    }
  }
  return "Could not sign in. Try again.";
}

export function LoginPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  async function handleLogin(value: LoginFormValues) {
    try {
      const result = await loginApi(value);
      if (!isAdmin(result.user)) {
        setAuthToken(null);
        setFormError("This dashboard is for admins. Employees should use the mobile app.");
        return;
      }
      setAuthToken(result.accessToken);
      await navigate({ to: "/dashboard" });
    } catch (error) {
      setFormError(loginErrorMessage(error));
    }
  }

  return (
    <main className="relative min-h-screen bg-background lg:grid lg:grid-cols-[minmax(280px,420px)_1fr]">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <aside className="hidden flex-col justify-between bg-primary px-10 py-12 text-primary-foreground lg:flex">
        <div>
          <p className="text-sm font-semibold tracking-[0.2em] text-primary-foreground/70">
            ORDERKING
          </p>
          <h1 className="mt-8 text-4xl font-semibold leading-tight">
            Time on the floor, reviewed in one place.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-primary-foreground/70">
            Approve entries, check shifts, and read weekly hours from the admin
            dashboard.
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-primary-foreground/70">
          <ShieldCheck className="size-4" aria-hidden />
          Admin access only
        </p>
      </aside>

      <section className="flex min-h-screen items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md p-8 shadow-sm">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground lg:hidden">
            ORDERKING
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground lg:mt-0">
            Sign in
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Use an admin email and password to open the dashboard.
          </p>

          <LoginForm
            formError={formError}
            onClearError={() => setFormError(null)}
            onSubmit={handleLogin}
          />

          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            Employees cannot use this dashboard. Clock in from the mobile app.
          </p>
        </Card>
      </section>
    </main>
  );
}
