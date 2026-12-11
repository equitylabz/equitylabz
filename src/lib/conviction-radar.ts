import type { RadarPoint } from "./demo-radar";
import { viewHistory, quadrantIndex, QUADRANT_STYLE } from "./radar-view-data";
import type { WatchlistFeedItem } from "./watchlist-feed";
import { isCoreEtf } from "./watchlist-data";
import { mergeDailyBars } from "./radar-history";
import { closeDateKey } from "./portfolio-closes";

export const RADAR_WINDOWS = ["1D", "1W", "1M", "1Y"] as const;
export type RadarWindow = (typeof RADAR_WINDOWS)[number];
const windows = { "1D": 1, "1W": 5, "1M": 21, "1Y": 252 };
const ranges = { "1W": "week", "1M": "month", "1Y": "year" } as const;

// Historical participation needs matching dated volume; never reuse today's RVOL as window RVOL.
function dailyObservation(point: RadarPoint, window: RadarWindow, quote: WatchlistFeedItem) {
  const close = quote.closeDate ? closeDateKey(quote.closeDate) : null;
  if (!quote.daily?.length || !close) return undefined;
  const bars = mergeDailyBars([], quote.daily, close);
  const count = windows[window];
  const last = bars.at(-1);
  const first = bars.at(-count-1);
  if (!first || !last || last.date !== close) return undefined;
  const span = (Date.parse(last.date)-Date.parse(first.date))/86400000;
  const maxSpan = window === "1D" ? 10 : window === "1W" ? 12 : window === "1M" ? 45 : 390;
  if (span > maxSpan) return undefined;
  const evidence = bars.slice(-count-20);
  if (evidence.some((bar,i) => i > 0 && (Date.parse(bar.date)-Date.parse(evidence[i-1]?.date ?? bar.date))/86400000 > 10)) return undefined;
  const baseline = bars.slice(-count-20,-count);
  const recent = bars.slice(-count);
  const average = baseline.length === 20 ? baseline.reduce((n,b) => n+b.volume,0)/20 : 0;
  const volume = average > 0 ? recent.reduce((n,b) => n+b.volume,0)/(count*average) : undefined;
  return { point: { ...point, change:(last.price/first.price-1)*100, ...(volume === undefined ? {} : {volume}) }, windowVolume:volume !== undefined };
}
export function windowObservation(
  point: RadarPoint,
  window: RadarWindow,
  connected: boolean,
  quote?: WatchlistFeedItem,
) {
  if (connected && quote) {
    const daily = dailyObservation(point, window, quote);
    if (daily) return daily;
  }
  if (window === "1D") return { point, windowVolume: true };
  if (connected) {
    const history = quote?.history[ranges[window]];
    const first = history?.[0];
    const last = history?.at(-1);
    if (!first || !last || first.price <= 0) return undefined;
    const start = Date.parse(first.label);
    const end = Date.parse(last.label);
    const minimumDays = window === "1W" ? 4 : window === "1M" ? 25 : 350;
    if (!Number.isFinite(start) || !Number.isFinite(end) || (end - start) / 86400000 < minimumDays)
      return undefined;
    return {
      point: { ...point, change: (last.price / first.price - 1) * 100 },
      windowVolume: false,
    };
  }
  const count = windows[window];
  const history = viewHistory(point, count + 21);
  const first = history.at(-count - 1);
  if (!first || first.price <= 0) return undefined;
  const recent = history.slice(-count);
  const baseline = history.slice(-count - 20, -count);
  const dailyAverage = baseline.reduce((sum, p) => sum + p.shares, 0) / baseline.length;
  const volume = recent.reduce((sum, p) => sum + p.shares, 0) / (count * dailyAverage);
  return {
    point: { ...point, change: (point.price / first.price - 1) * 100, volume },
    windowVolume: true,
  };
}

// Use absolute percentage movement: equal rises and falls have equal bubble sizes.
// A minimum radius preserves ticker readability; area grows with movement magnitude.
export const RADAR_MIN_RADIUS = 22;
export const RADAR_MAX_RADIUS = 34;
export function radarRadius(change: number, maximumMovement: number) {
  if (!Number.isFinite(change) || !Number.isFinite(maximumMovement) || maximumMovement <= 0)
    return RADAR_MIN_RADIUS;
  const ratio = Math.min(Math.abs(change) / maximumMovement, 1);
  return Math.sqrt(RADAR_MIN_RADIUS ** 2 + (RADAR_MAX_RADIUS ** 2 - RADAR_MIN_RADIUS ** 2) * ratio);
}
export const isRadarDrag = (distance: number) => distance >= 6;

export function guardrailPreview(
  code: string,
  etf: boolean,
  values: Record<string, number>,
  cash: number,
  amount = 1000,
) {
  const total = cash + Object.values(values).reduce((sum, n) => sum + n, 0);
  const core = Object.entries(values).reduce(
    (sum, [ticker, value]) => sum + (isCoreEtf(ticker) ? value : 0),
    0,
  );
  const coreWeight = total > 0 ? ((core + (isCoreEtf(code) ? amount : 0)) / total) * 100 : 0;
  const companyWeight = total > 0 ? (((values[code] ?? 0) + amount) / total) * 100 : 0;
  return {
    coreWeight,
    companyWeight,
    coreMet: coreWeight >= 40,
    capMet: etf || companyWeight <= 20 + 0.000001,
    cashMet: cash >= amount,
    total,
  };
}

export function radarNarrative(point: RadarPoint, connected: boolean, quote?: WatchlistFeedItem) {
  const observations = RADAR_WINDOWS.map((window) => ({
    window,
    observation: windowObservation(point, window, connected, quote),
  }));
  const moves = observations.flatMap(({ window, observation }) =>
    observation
      ? [
          `${window} ${observation.point.change >= 0 ? "+" : ""}${observation.point.change.toFixed(1)}%`,
        ]
      : [],
  );
  const group = QUADRANT_STYLE[quadrantIndex(point)];
  const missingVolume = observations.some(o => o.observation && !o.observation.windowVolume);
  return `${moves.join(" · ")}. The last close sits in ${group?.name ?? "the observed quadrant"}; this describes participation, not a prediction. ${connected ? missingVolume ? "Some windows lack historical volume; those price-only observations cannot establish sustained participation." : "Covered windows compare dated closes and volume; alignment is evidence to investigate, not a prediction. Missing windows are omitted." : "All windows use fictional classroom price and volume history."}`;
}
