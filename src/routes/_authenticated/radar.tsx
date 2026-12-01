import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  head: () =>
    pageHead(
      "ASX Radar",
      "Explore illustrative price-volume trails, sector rotation, sample Top 40 activity and portfolio decisions.",
    ),
  component: RadarDemo,
});
