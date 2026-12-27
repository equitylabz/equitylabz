import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { WatchlistDemo } from "@/components/app/DemoTrading";

export const Route = createFileRoute("/_authenticated/watchlist")({
  staticData: { sitemap: false },
  head: () => pageHead("Watchlist", "Search 64 ASX companies and 64 ETFs, compare evidence and build a thesis before practice trading."),
  component: WatchlistDemo,
});
