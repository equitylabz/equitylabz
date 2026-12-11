import type { RadarPoint } from './demo-radar';
import type { WatchlistFeedItem } from './watchlist-feed';
import { windowObservation } from './conviction-radar';
import { quadrantIndex, QUADRANT_STYLE, viewHistory } from './radar-view-data';
import { mergeDailyBars, type DailyMarketBar } from './radar-history';
import { sessionLabel } from './demo-market';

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

export const ROTATION_FILTERS = [
  ['emerging', 'Emerging uptrend'], ['holding', 'Holding its pattern'],
  ['sector', 'Sector-supported'], ['expansion', 'Expansion to investigate'],
  ['pressure', 'Under pressure'],
] as const;
export type RotationFilter = typeof ROTATION_FILTERS[number][0];
export type RotationStep = { date: string; change: number; volume: number; quadrant: number };
export const ROTATION_STAGES = [3, 2, 1, 0] as const;

export function rotationCandidates(points: RadarPoint[], peers: RadarPoint[], connected: boolean, quotes: Record<string, WatchlistFeedItem>, window: LensWindow) {
  return points.filter(p => p.price > 0).map(point => {
    const observations = tickerEvidence(point,connected,quotes[point.code]);
    const steps = tickerRotation(point,connected,quotes[point.code],window);
    const sector = sectorEvidence(point,peers,connected,quotes);
    const signals = rotationSignals(steps,observations,sector.find(s => s.window === window)?.supported ?? false);
    return {point,observations,steps,sector,signals};
  }).sort((a,b) => a.point.code.localeCompare(b.point.code));
}

/** Display range follows the pill without shortening history used by research filters. */
export function rotationDisplaySteps(steps: RotationStep[], window: LensWindow): RotationStep[] {
  return steps.slice(-(window === '1D' ? 1 : window === '1W' ? 5 : 21));
}

/** Historical quadrants use a rolling window at each dated close, not 1D→1W→1M as a timeline. */
export function rotationFromBars(bars: DailyMarketBar[], window: LensWindow): RotationStep[] {
  const count = window === '1D' ? 1 : window === '1W' ? 5 : 21;
  const ordered = mergeDailyBars([], bars, bars.map(b => b.date).sort().at(-1) ?? '');
  return ordered.flatMap((last, index) => {
    const first = ordered[index-count];
    const baseline = ordered.slice(Math.max(0,index-count-19),index-count+1);
    const recent = ordered.slice(index-count+1,index+1);
    if (!first || baseline.length !== 20 || recent.length !== count) return [];
    const evidence = [...baseline, ...recent];
    if (evidence.some((bar,i) => i > 0 && (Date.parse(bar.date)-Date.parse(evidence[i-1]?.date ?? bar.date))/86400000 > 10)) return [];
    const average = baseline.reduce((n,b) => n+b.volume,0)/20;
    if (average <= 0) return [];
    const change = (last.price/first.price-1)*100;
    const volume = recent.reduce((n,b) => n+b.volume,0)/(count*average);
    return [{date:last.date, change, volume, quadrant:quadrantIndex({change,volume})}];
  }).slice(-21);
}

export function tickerRotation(point: RadarPoint, connected: boolean, quote: WatchlistFeedItem | undefined, window: LensWindow) {
  if (connected) {
    if (!quote?.closeDate || !quote.daily?.length) return [];
    const close = new Date(quote.closeDate);
    if (!Number.isFinite(close.getTime())) return [];
    const closeDate = close.toISOString().slice(0,10);
    const bars = mergeDailyBars([],quote.daily,closeDate);
    if (bars.at(-1)?.date !== closeDate) return [];
    return rotationFromBars(bars,window);
  }
  const bars = viewHistory(point,84).map(p => ({date:new Date(sessionLabel(p.day)).toISOString().slice(0,10),price:p.price,volume:p.shares}));
  return rotationFromBars(bars,window);
}

export function sectorEvidence(point: RadarPoint, peers: RadarPoint[], connected: boolean, quotes: Record<string, WatchlistFeedItem>) {
  const basket = peers.filter(p => p.code !== point.code && p.sector === point.sector && p.price > 0);
  return LENS_WINDOWS.map(window => {
    const observations = basket.flatMap(p => {
      if (connected && (!quotes[point.code]?.closeDate || quotes[p.code]?.closeDate !== quotes[point.code]?.closeDate)) return [];
      const o = windowObservation(p,window,connected,quotes[p.code]);
      return o?.windowVolume ? [o.point] : [];
    });
    const values = observations.map(p => p.change).sort((a,b) => a-b);
    const midpoint = Math.floor(values.length/2);
    const median = values.length ? values.length%2 ? values[midpoint] ?? 0 : ((values[midpoint-1] ?? 0)+(values[midpoint] ?? 0))/2 : undefined;
    const rising = observations.filter(p => p.change > 0).length;
    const advancing = observations.filter(p => p.change > 0 && quadrantIndex(p) <= 1).length;
    return {window,total:basket.length,covered:observations.length,rising,advancing,median,
      supported:observations.length >= 3 && rising/observations.length > 0.5 && (median ?? 0) > 0};
  });
}

export function rotationSignals(steps: RotationStep[], observations: LensObservation[], sectorSupported: boolean) {
  const latest = steps.at(-1);
  const recent = steps.slice(-5);
  const entered = recent.findIndex((step,i) => step.quadrant === 1 && i > 0 && (recent[i-1]?.quadrant ?? 0) >= 2);
  const holding = steps.length >= 3 && steps.slice(-3).every(s => s.quadrant === 1);
  const complete = observations.length === 3 && observations.every(o => o.point && o.participation);
  const directions = observations.map(o => Math.sign(o.point?.change ?? 0));
  const quadrants = observations.map(o => o.point ? quadrantIndex(o.point) : -1);
  return {
    emerging:latest?.quadrant === 1 && entered >= 0,
    holding,
    sector:sectorSupported && latest !== undefined && latest.change > 0,
    mixed:complete && (new Set(directions).size > 1 || new Set(quadrants).size > 1),
    expansion:latest?.quadrant === 0,
    pressure:latest !== undefined && latest.change < 0 && latest.volume >= 1,
  };
}
