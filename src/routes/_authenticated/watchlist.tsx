import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { WatchlistDemo } from "@/components/app/DemoTrading";

export const Route = createFileRoute("/_authenticated/watchlist")({
  head: () => pageHead("Watchlist", "Track ASX 100 companies and core ETFs before you trade them."),
  component: WatchlistDemo,
});
