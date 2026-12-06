import type { RadarPoint } from "./demo-radar";
import { viewHistory, quadrantIndex, QUADRANT_STYLE } from "./radar-view-data";
import type { WatchlistFeedItem } from "./watchlist-feed";
import { isCoreEtf } from "./watchlist-data";

export const RADAR_WINDOWS = ["1D", "1W", "1M", "1Y"] as const;
export type RadarWindow = (typeof RADAR_WINDOWS)[number];
const windows = { "1D": 1, "1W": 5, "1M": 21, "1Y": 252 };
const ranges = { "1W": "week", "1M": "month", "1Y": "year" } as const;

// Connected price-only history cannot establish historical participation.
export function windowObservation(
  point: RadarPoint,
  window: RadarWindow,
  connected: boolean,
  quote?: WatchlistFeedItem,
) {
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
export function radarRadius(change: number, maximumMovement: number) {
  if (!Number.isFinite(change) || !Number.isFinite(maximumMovement) || maximumMovement <= 0)
    return 38;
  const ratio = Math.min(Math.abs(change) / maximumMovement, 1);
  return Math.sqrt(38 ** 2 + (56 ** 2 - 38 ** 2) * ratio);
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
  return `${moves.join(" · ")}. The last close sits in ${group?.name ?? "the observed quadrant"}; this describes participation, not a prediction. ${connected ? "Longer-window volume is not supplied, so sustained conviction cannot be established; missing price windows are omitted." : "All windows use fictional classroom price and volume history."}`;
}
