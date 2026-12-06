import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  head: () =>
    pageHead(
      "ASX Conviction Radar",
      "Investigate price direction, market participation and portfolio concentration with end-of-day observations and safe simulated decisions.",
    ),
  component: RadarDemo,
});
