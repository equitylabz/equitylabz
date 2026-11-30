import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { PortfolioDemo } from "@/components/app/DemoTrading";

export const Route = createFileRoute("/_authenticated/portfolio")({
  head: () => pageHead("Portfolio", "Your $10,000 practice portfolio."),
  component: PortfolioDemo,
});
