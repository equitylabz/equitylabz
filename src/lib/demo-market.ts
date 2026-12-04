import { WATCHLIST_ITEMS } from "./watchlist-data";

export type Instrument = {
  code: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  volume: number;
  etf: boolean;
};

/** The 64-company + 32-ETF classroom universe. All built-in quotes are fictional samples. */
export const INSTRUMENTS: Instrument[] = WATCHLIST_ITEMS.map((item) => ({
  code: item.code,
  name: item.name,
  sector: item.sector,
  price: item.price,
  change: item.change,
  volume: item.relativeVolume,
  etf: item.etf,
}));

const RADAR_COMPANY_CODES = ["BHP", "CBA", "CSL", "WDS", "XRO", "WES", "RIO", "FMG", "NST", "S32", "MIN", "NAB", "WBC", "ANZ", "MQG", "QBE", "SUN", "STO", "WHC", "COH", "RMD", "SHL", "WOW", "COL", "TWE", "ALL", "JBH", "HVN", "WTC", "CPU", "TCL", "BXB", "QAN"];
const RADAR_LEGACY: Instrument[] = ([
  ["REA", "REA Group", "Communication Services", 235, 1.8, 1.5],
  ["TLS", "Telstra", "Communication Services", 4.5, -0.2, 0.8],
  ["SEK", "SEEK", "Communication Services", 24, -1, 1.3],
  ["GMG", "Goodman Group", "Real Estate", 35, 1.4, 1.3],
  ["SCG", "Scentre Group", "Real Estate", 3.8, -0.6, 0.8],
  ["SGP", "Stockland", "Real Estate", 5.3, 0.3, 1.1],
  ["APA", "APA Group", "Utilities", 8, -0.7, 1.1],
] satisfies [string, string, string, number, number, number][]).map(([code, name, sector, price, change, volume]) => ({ code, name, sector, price, change, volume, etf: false }));
/** Radar keeps its established 40-company presentation basket; these extra sectors are not tradable. */
export const RADAR_INSTRUMENTS: Instrument[] = [
  ...INSTRUMENTS.filter((item) => !item.etf && RADAR_COMPANY_CODES.includes(item.code)),
  ...RADAR_LEGACY,
];

export const SECTORS = [
  "Materials",
  "Financials",
  "Health Care",
  "Energy",
  "Information Technology",
  "Consumer Discretionary",
  "Consumer Staples",
  "Industrials",
].map((sector) => {
  const companies = INSTRUMENTS.filter((item) => !item.etf && item.sector === sector);
  return [
    sector,
    Number((companies.reduce((sum, item) => sum + item.change, 0) / companies.length).toFixed(2)),
  ] as const;
});

export const QUADRANTS = [
  "High-Conviction Expansion",
  "Low-Volume Drift",
  "Orderly Consolidation",
  "Heavy Selling Pressure",
] as const;

export function quadrant(change: number, volume: number) {
  return change >= 0
    ? volume >= 1
      ? QUADRANTS[0]
      : QUADRANTS[1]
    : volume < 1
      ? QUADRANTS[2]
      : QUADRANTS[3];
}

// A repeatable fictional share-volume sequence. The starting session retains
// the author's sample relative volumes; all averages use actual prior samples.
function rawShares(index: number, base: Instrument, day: number) {
  return Math.round(
    (650000 + (index % 9) * 310000) *
      (1 + 0.18 * Math.sin(day * 0.71 + index)) *
      (1 + (base.volume - 1) * Math.cos(day * 1.7)),
  );
}
function sampleShares(index: number, base: Instrument, day: number) {
  if (day !== 0) return rawShares(index, base, day);
  const average =
    Array.from({ length: 20 }, (_, offset) => rawShares(index, base, -offset - 1)).reduce(
      (a, b) => a + b,
      0,
    ) / 20;
  return Math.round(average * base.volume);
}
export function sampleVolume(code: string, day: number, universe: Instrument[] = INSTRUMENTS) {
  const index = universe.findIndex((i) => i.code === code);
  const base = universe[index];
  if (!base) return undefined;
  const shares = sampleShares(index, base, day);
  const averageShares =
    Array.from({ length: 20 }, (_, offset) => sampleShares(index, base, day - offset - 1)).reduce(
      (a, b) => a + b,
      0,
    ) / 20;
  return { shares, averageShares, volume: Number((shares / averageShares).toFixed(2)) };
}

export function quote(code: string, day: number, universe: Instrument[] = INSTRUMENTS) {
  const base = universe.find((i) => i.code === code);
  if (!base) return undefined;
  const change = day === 0 ? base.change : Number((base.change * Math.cos(day * 1.7)).toFixed(2));
  let price = base.price;
  for (let d = 1; d <= day; d++) price *= 1 + (base.change * Math.cos(d * 1.7)) / 100;
  for (let d = 0; d > day; d--)
    price /= 1 + (d === 0 ? base.change : base.change * Math.cos(d * 1.7)) / 100;
  return {
    ...base,
    price: Number(price.toFixed(2)),
    change,
    volume: sampleVolume(code, day, universe)?.volume ?? base.volume,
  };
}

export function sessionLabel(day: number) {
  const date = new Date("2026-11-27T00:00:00Z");
  const direction = day < 0 ? -1 : 1;
  for (let i = 0; i < Math.abs(day); i++) {
    date.setUTCDate(date.getUTCDate() + direction);
    while (date.getUTCDay() === 0 || date.getUTCDay() === 6)
      date.setUTCDate(date.getUTCDate() + direction);
  }
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const money = (value: number) =>
  value.toLocaleString("en-AU", { style: "currency", currency: "AUD" });
