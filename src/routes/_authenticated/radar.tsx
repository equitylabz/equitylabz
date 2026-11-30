import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  head: () => pageHead("ASX Radar", "See how your stocks moved by price and volume."),
  component: RadarDemo,
});
