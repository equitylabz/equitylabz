import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { CoachSetupPage } from "@/components/app/CoachSetupPage";

export const Route = createFileRoute("/_authenticated/coach_/setup")({
  head: () => pageHead("Set up your Equity Coach", "Choose an illustrated coach, personality and nickname for the Equitylabz classroom simulation."),
  component: CoachSetupPage,
});
