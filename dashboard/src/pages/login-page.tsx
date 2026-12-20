import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import axios from "axios";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { loginApi } from "@/apis/auth.api";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { fieldError } from "@/components/form-field-error";
import { Input } from "@/components/input";
import { PasswordInput } from "@/components/password-input";
import { ThemeToggle } from "@/components/theme-toggle";
import { isAdmin, setAuthToken } from "@/lib/auth";

const loginFormSchema = z.object({
  email: z.string().min(1, "Email is required").email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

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

function isLoginFormValid(values: { email: string; password: string }) {
  return loginFormSchema.safeParse(values).success;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: {
      onChange: loginFormSchema,
      onSubmit: loginFormSchema,
    },
    onSubmit: async ({ value }) => {
      setFormError(null);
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
    },
  });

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

          <form
            className="mt-6 flex flex-col gap-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void form.handleSubmit();
            }}
          >
            {formError ? (
              <Alert tone="error" title="Sign in failed">
                {formError}
              </Alert>
            ) : null}

            <form.Subscribe
              selector={(state) => ({ isSubmitting: state.isSubmitting })}
            >
              {({ isSubmitting }) => (
                <>
                  <form.Field name="email">
                    {(field) => (
                      <Input
                        label="Email"
                        type="email"
                        autoComplete="username"
                        autoFocus
                        required
                        disabled={isSubmitting}
                        placeholder="admin@company.com"
                        iconLeading={<Mail className="size-4" />}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => {
                          setFormError(null);
                          field.handleChange(event.target.value);
                        }}
                        error={fieldError(field.state.meta)}
                      />
                    )}
                  </form.Field>

                  <form.Field name="password">
                    {(field) => (
                      <PasswordInput
                        label="Password"
                        required
                        disabled={isSubmitting}
                        placeholder="Enter your password"
                        iconLeading={<Lock className="size-4" />}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => {
                          setFormError(null);
                          field.handleChange(event.target.value);
                        }}
                        error={fieldError(field.state.meta)}
                      />
                    )}
                  </form.Field>
                </>
              )}
            </form.Subscribe>

            <form.Subscribe
              selector={(state) => ({
                isSubmitting: state.isSubmitting,
                values: state.values,
              })}
            >
              {({ isSubmitting, values }) => {
                const formValid = isLoginFormValid(values);
                return (
                  <Button
                    type="submit"
                    className="mt-1 w-full"
                    size="lg"
                    loading={isSubmitting}
                    disabled={!formValid || isSubmitting}
                  >
                    {isSubmitting ? "Signing in…" : "Sign in"}
                  </Button>
                );
              }}
            </form.Subscribe>
          </form>

          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            Employees cannot use this dashboard. Clock in from the mobile app.
          </p>
        </Card>
      </section>
    </main>
  );
}
