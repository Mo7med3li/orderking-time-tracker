import { createFileRoute } from "@tanstack/react-router";
import { TimeEntriesPage } from "@/pages/time-entries-page";

export const Route = createFileRoute("/_app/time-entries")({
  component: TimeEntriesPage,
});
