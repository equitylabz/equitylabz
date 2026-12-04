import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { WatchlistDemo } from "@/components/app/DemoTrading";

export const Route = createFileRoute("/_authenticated/watchlist")({
  head: () => pageHead("Watchlist", "Search 64 ASX companies and 32 ETFs, compare evidence and build a thesis before practice trading."),
  component: WatchlistDemo,
});
