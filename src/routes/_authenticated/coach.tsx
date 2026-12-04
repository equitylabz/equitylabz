import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { EquityCoachPage } from "@/components/app/EquityCoachPage";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => pageHead("Equity Coach", "Set up your classroom coach, examine simulation evidence and build a thoughtful thesis without financial advice."),
  component: EquityCoachPage,
});