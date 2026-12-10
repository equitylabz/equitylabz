import type { RadarPoint } from './demo-radar';
import type { WatchlistFeedItem } from './watchlist-feed';
import { windowObservation } from './conviction-radar';
import { quadrantIndex, QUADRANT_STYLE } from './radar-view-data';

export const LENS_WINDOWS = ['1D', '1W', '1M'] as const;
export type LensWindow = typeof LENS_WINDOWS[number];
export type LensObservation = { window: LensWindow; point?: RadarPoint; participation: boolean };
export function tickerEvidence(point: RadarPoint, connected: boolean, quote?: WatchlistFeedItem): LensObservation[] {
  return LENS_WINDOWS.map(window => {
    const observation = windowObservation(point, window, connected, quote);
    return { window, ...(observation ? { point: observation.point } : {}), participation: observation?.windowVolume ?? false };
  });
}
export function evidenceVerdict(observations: LensObservation[]) {
  if (observations.some(o => !o.point || !o.participation)) return 'Not enough history';
  const points = observations.flatMap(o => o.point ? [o.point] : []);
  const direction = Math.sign(points[0]?.change ?? 0);
  if (points.some(p => Math.sign(p.change) !== direction)) return 'Direction has reversed';
  if (direction === 0) return 'Evidence is mixed';
  if (points.every(p => p.volume >= 1)) return 'Evidence aligns';
  if (points.every(p => p.volume < 1)) return 'Direction holds · lighter activity';
  return 'Evidence is mixed';
}
export function convictionGroups(points: RadarPoint[], connected: boolean, quotes: Record<string, WatchlistFeedItem>) {
  const observations = points.map(point => tickerEvidence(point, connected, quotes[point.code]));
  return QUADRANT_STYLE.map((style, quadrant) => ({
    ...style,
    windows: LENS_WINDOWS.map((window, index) => {
      const available = observations.flatMap(row => {
        const o = row[index];
        return o?.point && o.participation ? [o.point] : [];
      });
      const stocks = available.filter(p => quadrantIndex(p) === quadrant).sort((a,b) => b.volume-a.volume || a.code.localeCompare(b.code));
      return { window, stocks, covered: available.length, total: points.length,
        breadth: available.length ? stocks.length / available.length * 100 : 0,
        price: stocks.length ? stocks.reduce((n,p) => n+p.change,0)/stocks.length : 0,
        volume: stocks.length ? stocks.reduce((n,p) => n+p.volume,0)/stocks.length : 0 };
    }),
  }));
}
