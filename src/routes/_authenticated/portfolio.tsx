import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PortfolioDemo } from "@/components/app/PortfolioDemo";

export const Route = createFileRoute("/_authenticated/portfolio")({
  head: () =>
    pageHead(
      "Portfolio",
      "Your $10,000 practice portfolio with Radar decision context, next-close orders and evidence reviews.",
    ),
  component: PortfolioDemo,
});
