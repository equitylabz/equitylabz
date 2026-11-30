import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { ComingNext, PageHeader } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/radar")({
  head: () => pageHead("ASX Radar", "See how your stocks moved by price and volume."),
  component: ASXRadarPage,
});

function ASXRadarPage() {
  return (
    <div>
      <PageHeader title="ASX Radar" intro="See how your stocks moved by price and volume." />
      <ComingNext items={["Four-quadrant chart: High-Conviction Expansion, Low-Volume Drift, Orderly Consolidation, Heavy Selling Pressure", "Shows only your portfolio and watchlist stocks by default", "Sector View across all 11 ASX sectors", "Replay to see stocks rotate between quadrants over days"]} />
    </div>
  );
}
