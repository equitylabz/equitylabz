import { Link } from "@tanstack/react-router";
import { Bell, ArrowRight } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { usePortfolioHealthRecords } from "@/hooks/use-portfolio-health";
import { portfolioHealthEvents } from "@/lib/portfolio-health";
import { sourceLabel, type PortfolioFeed, type FeedSource } from "@/lib/portfolio";
import type { WatchlistFeed } from "@/lib/watchlist-feed";
import { Button } from "@/components/ui/button";
export function PortfolioAlerts({
  feed,
  source,
  news,
  newsSource,
}: {
  feed: PortfolioFeed;
  source: FeedSource;
  news: WatchlistFeed;
  newsSource: FeedSource;
}) {
  const { state } = useDemo();
  const records = usePortfolioHealthRecords();
  const events = portfolioHealthEvents(state, feed, source, news, newsSource);
  const event = events[0];
  if (!event) return null;
  const saved = records.data?.some((record) => record.close_date === event.closeDate);
  return (
    <section
      className="home-fade-in flex h-full flex-col rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-card"
      aria-labelledby="portfolio-alerts-title"
    >
      <h2 id="portfolio-alerts-title" className="flex items-center gap-2 text-lg font-bold">
        <Bell className="size-5 text-primary" />
        Your Portfolio Alerts
      </h2>
      <p className="mt-2 text-xs font-semibold text-muted-foreground">
        {sourceLabel(event.source)} · close {feed.closeDate} ·{" "}
        {saved ? "Reflection saved" : "New review"}
      </p>
      <h3 className="mt-3 text-lg font-bold">{event.title}</h3>
      <p className="mt-2 mb-4 text-sm text-muted-foreground">
        {saved
          ? "Your reflection is saved. Revisit your evidence and review trigger."
          : "Notice the change, investigate evidence, then decide. Keeping your portfolio unchanged is a valid response."}
      </p>
      <p className="mb-4 text-xs font-semibold text-primary">
        {source === "sample"
          ? "Sample practice · no account XP"
          : "+25 XP for one completed health check per market-close date"}
        {events.length > 1 ? ` · ${events.length} events to review` : ""}
      </p>
      <Button asChild className="mt-auto min-h-12 self-start">
        <Link to="/portfolio" search={{ health: event.id }} hash="portfolio-health-check">
          {saved ? "Revisit health check" : "Review this event"}
          <ArrowRight className="size-4" />
        </Link>
      </Button>
      {records.isError ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Saved review status is temporarily unavailable.
        </p>
      ) : null}
    </section>
  );
}
