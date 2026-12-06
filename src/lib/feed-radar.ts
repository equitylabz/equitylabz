import type { RadarPoint } from "./demo-radar";
import type { WatchlistFeed } from "./watchlist-feed";
import { WATCHLIST_ITEMS } from "./watchlist-data";
import { viewQuote } from "./radar-view-data";

export function feedRadarPoints(feed: WatchlistFeed, day: number, codes: string[]): RadarPoint[] {
  return codes.flatMap(code => {
    const q = feed.items[code];
    const i = WATCHLIST_ITEMS.find(item => item.code === code) ?? viewQuote(code, day);
    if (!q || !i || q.relativeVolume <= 0) return [];
    return [{ code, name: q.name ?? i.name, sector: i.sector, day, price: q.price, change: q.change,
      volume: q.relativeVolume, shares: q.volumeShares, averageShares: q.averageVolumeShares ?? q.volumeShares / q.relativeVolume,
      tradedValue: q.volumeShares * q.price }];
  });
}

export function aggregateFeedRadar(points: RadarPoint[], code: string, name: string, day: number): RadarPoint {
  const shares = points.reduce((sum,p) => sum + p.shares, 0);
  const averageShares = points.reduce((sum,p) => sum + p.averageShares, 0);
  return { code, name, sector: name, day, price: 0,
    change: points.length ? points.reduce((sum,p) => sum + p.change, 0) / points.length : 0,
    volume: averageShares ? shares / averageShares : 1, shares, averageShares,
    tradedValue: points.reduce((sum,p) => sum + p.tradedValue, 0) };
}