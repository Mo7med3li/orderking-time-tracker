import { createFileRoute, redirect } from "@tanstack/react-router";
import { loadSession } from "@/lib/auth";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const user = await loadSession();
    throw redirect({ to: user ? "/dashboard" : "/login" });
  },
});
