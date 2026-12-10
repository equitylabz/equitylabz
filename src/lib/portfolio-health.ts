import type { DemoState } from "./demo-engine";
import { closeDateKey } from "./portfolio-closes";
import {
  holdingRows,
  portfolioQuoteSource,
  type PortfolioFeed,
  type FeedSource,
} from "./portfolio";
import { safeMarketUrl } from "./market-evidence";
import type { WatchlistFeed } from "./watchlist-feed";

export const HEALTH_XP = 25;
export const HEALTH_FIELD_MIN = 20;
export const HEALTH_FIELD_MAX = 1500;
export type HealthEvent = {
  id: string;
  closeDate: string;
  title: string;
  detail: string;
  source: FeedSource;
  kind: "movement" | "news" | "review";
  code?: string;
  change?: number;
  impact?: number;
  headline?: string;
  url?: string;
  published?: string;
};
export type HealthReflection = {
  observation: string;
  evidence: string;
  thesis: string;
  response: string;
  review_trigger: string;
};
export const HEALTH_RESPONSES = ["unchanged", "investigate", "consider-order"] as const;
export function validHealthReflection(value: HealthReflection) {
  return (
    [value.observation, value.evidence, value.thesis, value.review_trigger].every(
      (text) => text.trim().length >= HEALTH_FIELD_MIN && text.trim().length <= HEALTH_FIELD_MAX,
    ) && HEALTH_RESPONSES.some((response) => response === value.response)
  );
}
export function healthAwardKey(date: string) {
  return `health:${date}`;
}
/** Only supplied holdings quotes and dated, attributed stories become connected alerts. */
export function portfolioHealthEvents(
  state: DemoState,
  feed: PortfolioFeed,
  source: FeedSource,
  news: WatchlistFeed,
  newsSource: FeedSource,
): HealthEvent[] {
  const closeDate = closeDateKey(feed.closeDate) ?? "";
  const rows = holdingRows(state, feed).filter(
    (row) => portfolioQuoteSource(feed, row.code, source) !== "sample" || source === "sample",
  );
  const movements: HealthEvent[] = rows
    .filter((row) => Math.abs(row.dayPercent) >= 3)
    .sort((a, b) => Math.abs(b.dayPercent) - Math.abs(a.dayPercent))
    .map((row) => ({
      id: `movement:${row.code}`,
      closeDate,
      code: row.code,
      kind: "movement",
      source,
      title: `${row.code} ${row.dayPercent >= 0 ? "+" : ""}${row.dayPercent.toFixed(2)}% at the close`,
      detail:
        "Observed price movement, not an explanation. Compare evidence with your original thesis.",
      change: row.dayPercent,
      impact: row.dayChange,
    }));
  const stories: HealthEvent[] = [];
  if (
    source !== "sample" &&
    newsSource !== "sample" &&
    closeDateKey(news.closeDate) === closeDate
  ) {
    for (const row of rows) {
      const item = news.items[row.code];
      const candidates = [...(item?.announcements ?? []), ...(item?.news ? [item.news] : [])];
      for (const story of candidates) {
        const url = safeMarketUrl(story.url);
        const published =
          closeDateKey(story.date) ??
          (/^\d{4}-\d{2}-\d{2}/.test(story.date) ? story.date.slice(0, 10) : null);
        if (
          !url ||
          !story.source ||
          !published ||
          published > closeDate ||
          published <
            new Date(Date.parse(`${closeDate}T00:00:00Z`) - 7 * 86400000).toISOString().slice(0, 10)
        )
          continue;
        if (stories.some((event) => event.url === url)) continue;
        stories.push({
          id: `news:${row.code}:${stories.length}`,
          closeDate,
          code: row.code,
          kind: "news",
          source: newsSource,
          title: `${row.code}: ${story.headline}`.slice(0, 500),
          headline: story.headline,
          detail: `Dated source: ${story.source}. A report alone does not establish why a price moved.`,
          url,
          published: story.date,
        });
      }
    }
  }
  // Leave room for news when large moves dominate the portfolio.
  const selected = [...movements.slice(0, stories.length ? 2 : 3), ...stories].slice(0, 3);
  if (selected.length) return selected;
  return [
    {
      id: "review",
      closeDate,
      kind: "review",
      source,
      title: Object.values(state.holdings).some((q) => q > 0)
        ? "Review your portfolio thesis and concentration"
        : "Investigate your first practice investment",
      detail:
        "No qualifying supplied alert at this close. Review evidence and uncertainty without inventing a market event.",
    },
  ];
}
