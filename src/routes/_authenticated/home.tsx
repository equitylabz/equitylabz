import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { HomeHub } from "@/components/app/HomeHub";

export const Route = createFileRoute("/_authenticated/home")({
  staticData: { sitemap: false },
  head: () =>
    pageHead(
      "Home",
      "Your Equitylabz home: your Equity Tower floor, your one next task and the latest end-of-day market close.",
    ),
  component: HomeHub,
});
