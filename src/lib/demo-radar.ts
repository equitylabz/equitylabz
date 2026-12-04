import { RADAR_INSTRUMENTS, quadrant, quote, sampleVolume } from "./demo-market";
import type { DemoState, Order } from "./demo-engine";

export type RadarPoint = {
  code: string;
  name: string;
  sector: string;
  day: number;
  price: number;
  change: number;
  volume: number;
  shares: number;
  averageShares: number;
  tradedValue: number;
};
export type RadarSnapshot = {
  day: number;
  price: number;
  change: number;
  volume: number;
  sector: string;
  sectorChange: number;
  marketChange: number;
  evidence: string[];
};
export const EVIDENCE = [
  "Company disclosure / news considered",
  "Sector and market compared",
  "Volume and recent closes examined",
  "Portfolio concentration checked",
];

// Every volume, price and ranking below is fictional, including historical closes.
export function radarQuote(code: string, day: number): RadarPoint | undefined {
  const q = quote(code, day, RADAR_INSTRUMENTS);
  const volume = sampleVolume(code, day, RADAR_INSTRUMENTS);
  if (!q || !volume) return undefined;
  const { shares, averageShares } = volume;
  return { ...q, day, averageShares, shares, tradedValue: shares * q.price };
}
export function companyPoints(day: number) {
  return RADAR_INSTRUMENTS.filter((i) => !i.etf).flatMap((i) => {
    const q = radarQuote(i.code, day);
    return q ? [q] : [];
  });
}
export function topActive(day: number): RadarPoint[] {
  return companyPoints(day)
    .sort((a, b) => b.tradedValue - a.tradedValue || a.code.localeCompare(b.code))
    .slice(0, 40);
}
function aggregate(points: RadarPoint[], code: string, name: string, day: number): RadarPoint {
  const shares = points.reduce((sum, p) => sum + p.shares, 0);
  const averageShares = points.reduce((sum, p) => sum + p.averageShares, 0);
  return {
    code,
    name,
    sector: name,
    day,
    price: 0,
    change: points.length ? points.reduce((sum, p) => sum + p.change, 0) / points.length : 0,
    volume: averageShares ? shares / averageShares : 1,
    shares,
    averageShares,
    tradedValue: points.reduce((sum, p) => sum + p.tradedValue, 0),
  };
}
export function sectorPoints(day: number) {
  const points = companyPoints(day);
  return [...new Set(points.map((p) => p.sector))].map((sector) =>
    aggregate(
      points.filter((p) => p.sector === sector),
      sector,
      sector,
      day,
    ),
  );
}
export const marketPoint = (day: number) =>
  aggregate(companyPoints(day), "MARKET", "Sample company basket", day);
export function comparisonPoints(code: string, day: number) {
  const company = radarQuote(code, day);
  if (!company) return [];
  const sector = sectorPoints(day).find((s) => s.code === company.sector);
  return [company, ...(sector ? [sector] : []), marketPoint(day)];
}
export function pointHistory(point: RadarPoint, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const day = point.day - count + 1 + i;
    return point.code === "MARKET"
      ? marketPoint(day)
      : (radarQuote(point.code, day) ?? sectorPoints(day).find((s) => s.code === point.code));
  }).filter((p): p is RadarPoint => p !== undefined);
}
export function captureRadar(
  code: string,
  day: number,
  evidence: string[] = [],
): RadarSnapshot | undefined {
  const p = radarQuote(code, day);
  if (!p) return undefined;
  return {
    day,
    price: p.price,
    change: p.change,
    volume: p.volume,
    sector: p.sector,
    sectorChange: sectorPoints(day).find((s) => s.code === p.sector)?.change ?? 0,
    marketChange: marketPoint(day).change,
    evidence: evidence.filter((e) => EVIDENCE.includes(e)),
  };
}
export function reviewReady(order: Order, day: number) {
  return order.status === "filled" && day >= order.placedDay + 4;
}
export function holdingChange(state: DemoState, code: string) {
  const buys = state.orders.filter(
    (o) =>
      o.code === code && o.side === "buy" && o.status === "filled" && o.fillPrice !== undefined,
  );
  const shares = buys.reduce((sum, o) => sum + o.quantity, 0);
  const cost = buys.reduce((sum, o) => sum + o.quantity * (o.fillPrice ?? 0), 0);
  const current = quote(code, state.day);
  return shares && cost && current ? (current.price / (cost / shares) - 1) * 100 : undefined;
}
export const pointQuadrant = (p: Pick<RadarPoint, "change" | "volume">) =>
  quadrant(p.change, p.volume);
