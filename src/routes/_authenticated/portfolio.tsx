import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { ComingNext, PageHeader } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/portfolio")({
  head: () => pageHead("Portfolio", "Your $10,000 practice portfolio."),
  component: PortfolioPage,
});

function PortfolioPage() {
  return (
    <div>
      <PageHeader title="Portfolio" intro="Your $10,000 practice portfolio." />
      <ComingNext items={["Total value, today's change and cash available", "Diversification Health Score (0\u2013100)", "Order ticket with the 20% cap, Radar quadrant and 1-sentence thesis", "Orders fill at the next close"]} />
    </div>
  );
}
