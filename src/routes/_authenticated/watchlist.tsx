import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { ComingNext, PageHeader } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/watchlist")({
  head: () => pageHead("Watchlist", "Track ASX 100 companies and core ETFs before you trade them."),
  component: WatchlistPage,
});

function WatchlistPage() {
  return (
    <div>
      <PageHeader title="Watchlist" intro="Track ASX 100 companies and core ETFs before you trade them." />
      <ComingNext items={["Search limited to ASX 100 companies and core ETFs (VAS, A200, IOZ, IVV, NDQ, VGS, ETHI)", "End-of-day price and change for each stock", "One-tap add to the ASX Radar"]} />
    </div>
  );
}
