import { createFileRoute } from "@tanstack/react-router";
import { DesignSystemPage } from "@/pages/design-system-page";

export const Route = createFileRoute("/_app/design-system")({
  component: DesignSystemPage,
});
