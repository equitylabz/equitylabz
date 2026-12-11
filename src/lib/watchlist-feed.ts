import { isDailyMarketBars, type DailyMarketBar } from "./radar-history";
import { quote, sampleVolume } from "./demo-market";
import { portfolioCloseLabel } from "./portfolio";
import { isFinancials, isAnnouncement, type MarketFinancials, type CompanyAnnouncement } from "./market-evidence";
import {
  WATCHLIST_CLOSE,
  WATCHLIST_ITEMS,
  watchlistHistory,
  type WatchlistItem,
  type WatchlistRange,
} from "./watchlist-data";

export type WatchlistNews = { date: string; headline: string; why: string; excerpt?: string; source?: string; url?: string };
export type WatchlistFeedItem = {
  intelligence?: import("./ticker-intelligence").TickerIntelligence;
  name?: string;
  daily?: DailyMarketBar[];
  price: number;
  change: number;
  relativeVolume: number;
  volumeShares: number;
  averageVolumeShares?: number;
  history: Record<WatchlistRange, { label: string; price: number }[]>;
  news?: WatchlistNews | null;
  newsArticles?: WatchlistNews[];
  financials?: MarketFinancials | null;
  announcements?: CompanyAnnouncement[];
  closeDate?: string;
};
export type WatchlistFeed = {
  closeDate: string;
  index: { level: number; change: number; date: string };
  items: Record<string, WatchlistFeedItem>;
};

function sampleNews(item: WatchlistItem, date: string): WatchlistNews {
  if (item.etf) {
    return {
      date,
      headline: `Classroom scenario: compare ${item.code}'s holdings, concentration and costs`,
      why: `A fund's daily move reflects its holdings; the headline does not establish a cause or a future return.`,
    };
  }
  return {
    date,
    headline: `Classroom scenario: investigate what new evidence could explain ${item.code}'s move`,
    why: `${item.sector} companies can respond to sector-wide and company-specific evidence. Price and volume alone cannot identify the cause.`,
  };
}

export function sampleWatchlistFeed(day: number): WatchlistFeed {
  const closeDate = day === 0 ? WATCHLIST_CLOSE.date : portfolioCloseLabel(day);
  return {
    closeDate,
    index: {
      level: day === 0 ? WATCHLIST_CLOSE.level : Number((WATCHLIST_CLOSE.level + day * 18.4).toFixed(1)),
      change: day === 0 ? WATCHLIST_CLOSE.change : Number((0.61 * Math.cos(day * 1.3)).toFixed(2)),
      date: closeDate,
    },
    items: Object.fromEntries(WATCHLIST_ITEMS.map((item) => {
      const current = quote(item.code, day);
      const volume = sampleVolume(item.code, day);
      const value: WatchlistFeedItem = {
        price: current?.price ?? item.price,
        change: current?.change ?? item.change,
        relativeVolume: volume?.volume ?? item.relativeVolume,
        volumeShares: volume?.shares ?? item.volumeShares,
        history: {
          week: watchlistHistory(item, "week", current?.price ?? item.price),
          month: watchlistHistory(item, "month", current?.price ?? item.price),
          year: watchlistHistory(item, "year", current?.price ?? item.price),
        },
        news: sampleNews(item, closeDate),
      };
      return [item.code, value];
    })),
  };
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
function isHistory(value: unknown) {
  return !!value && typeof value === "object" && (["week", "month", "year"] as const).every((range) => {
    const points = (value as Record<string, unknown>)[range];
    return Array.isArray(points) && points.length > 1 && points.every((point) =>
      !!point && typeof point === "object" &&
      typeof (point as { label?: unknown }).label === "string" &&
      isNumber((point as { price?: unknown }).price));
  });
}
function isFeedItem(value: unknown): value is WatchlistFeedItem {
  if (!value || typeof value !== "object") return false;
  const item = value as WatchlistFeedItem;
  return isNumber(item.price) && item.price >= 0 && isNumber(item.change) &&
    isNumber(item.relativeVolume) && item.relativeVolume >= 0 &&
    isNumber(item.volumeShares) && item.volumeShares >= 0 && isHistory(item.history) &&
    (item.daily === undefined || isDailyMarketBars(item.daily)) &&
    (item.news == null || (typeof item.news.date === "string" && typeof item.news.headline === "string" &&
    typeof item.news.why === "string")) &&
    (item.newsArticles === undefined || (Array.isArray(item.newsArticles) && item.newsArticles.length <= 5 && item.newsArticles.every(n => typeof n.date === 'string' && typeof n.headline === 'string' && typeof n.why === 'string' && (n.excerpt === undefined || typeof n.excerpt === 'string')))) &&
    (item.financials == null || isFinancials(item.financials)) &&
    (item.announcements === undefined || (Array.isArray(item.announcements) && item.announcements.every(isAnnouncement)));
}
export function isWatchlistFeed(value: unknown): value is WatchlistFeed {
  if (!value || typeof value !== "object") return false;
  const feed = value as WatchlistFeed;
  return typeof feed.closeDate === "string" && !!feed.index &&
    isNumber(feed.index.level) && isNumber(feed.index.change) && typeof feed.index.date === "string" &&
    !!feed.items && typeof feed.items === "object" && Object.keys(feed.items).length > 0 &&
    Object.values(feed.items).every(isFeedItem);
}
