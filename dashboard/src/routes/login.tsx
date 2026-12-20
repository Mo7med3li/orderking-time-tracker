import { createFileRoute, redirect } from "@tanstack/react-router";
import { loadSession } from "@/lib/auth";
import { LoginPage } from "@/pages/login-page";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    const user = await loadSession();
    if (user) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});
