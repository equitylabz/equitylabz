import type { RadarPoint } from "./demo-radar";
import type { WatchlistFeed } from "./watchlist-feed";
import { WATCHLIST_ITEMS } from "./watchlist-data";

export function feedRadarPoints(feed: WatchlistFeed, day: number, codes: string[]): RadarPoint[] {
  return codes.flatMap(code => {
    const q = feed.items[code];
    const i = WATCHLIST_ITEMS.find(item => item.code === code);
    if (!q || !i || q.relativeVolume <= 0) return [];
    return [{ code, name: i.name, sector: i.sector, day, price: q.price, change: q.change,
      volume: q.relativeVolume, shares: q.volumeShares, averageShares: q.volumeShares / q.relativeVolume,
      tradedValue: q.volumeShares * q.price }];
  });
}