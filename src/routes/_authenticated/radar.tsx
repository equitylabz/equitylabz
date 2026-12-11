import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  validateSearch: (search: Record<string, unknown>): { rotation?: string } => ({
    ...(typeof search["rotation"] === "string" ? { rotation: search["rotation"] } : {}),
  }),
  head: () =>
    pageHead(
      "ASX Conviction Radar",
      "Investigate price direction, market participation and portfolio concentration with end-of-day observations and safe simulated decisions.",
    ),
  component: RadarDemo,
});
