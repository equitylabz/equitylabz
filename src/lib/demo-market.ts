export type Instrument = {
  code: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  volume: number;
  etf: boolean;
};
/** Illustrative classroom quotes, not verified market observations. */
export const INSTRUMENTS: Instrument[] = [
  {
    code: "BHP",
    name: "BHP Group",
    sector: "Materials",
    price: 57.4,
    change: 1.45,
    volume: 1.6,
    etf: false,
  },
  {
    code: "CBA",
    name: "Commonwealth Bank",
    sector: "Financials",
    price: 158.4,
    change: 0.42,
    volume: 0.8,
    etf: false,
  },
  {
    code: "CSL",
    name: "CSL Limited",
    sector: "Health Care",
    price: 239.28,
    change: -0.7,
    volume: 0.7,
    etf: false,
  },
  {
    code: "WDS",
    name: "Woodside Energy",
    sector: "Energy",
    price: 26.8,
    change: -1.2,
    volume: 1.5,
    etf: false,
  },
  {
    code: "XRO",
    name: "Xero",
    sector: "Information Technology",
    price: 164.2,
    change: 2.73,
    volume: 1.9,
    etf: false,
  },
  {
    code: "WES",
    name: "Wesfarmers",
    sector: "Consumer Discretionary",
    price: 73.4,
    change: 0.6,
    volume: 0.9,
    etf: false,
  },
  ...(
    [
      ["RIO", "Rio Tinto", "Materials", 119, -0.6, 1.3],
      ["FMG", "Fortescue", "Materials", 21, 1.9, 1.7],
      ["NST", "Northern Star Resources", "Materials", 30, 0.8, 1.2],
      ["S32", "South32", "Materials", 3.5, -1.1, 0.8],
      ["MIN", "Mineral Resources", "Materials", 42, -2.1, 1.8],
      ["NAB", "National Australia Bank", "Financials", 39, 0.9, 1.2],
      ["WBC", "Westpac", "Financials", 32, -0.4, 0.9],
      ["ANZ", "ANZ Group", "Financials", 29, 0.7, 1.1],
      ["MQG", "Macquarie Group", "Financials", 225, 1.3, 1.4],
      ["QBE", "QBE Insurance", "Financials", 19, -0.8, 1.6],
      ["SUN", "Suncorp", "Financials", 18, 0.2, 0.7],
      ["STO", "Santos", "Energy", 7, -1.5, 1.4],
      ["WHC", "Whitehaven Coal", "Energy", 6, 1.1, 0.8],
      ["COH", "Cochlear", "Health Care", 290, 0.9, 1.1],
      ["RMD", "ResMed", "Health Care", 36, -1.2, 1.3],
      ["SHL", "Sonic Healthcare", "Health Care", 29, 0.3, 0.6],
      ["WOW", "Woolworths", "Consumer Staples", 31, -0.5, 1.2],
      ["COL", "Coles Group", "Consumer Staples", 18, 0.7, 0.9],
      ["TWE", "Treasury Wine Estates", "Consumer Staples", 11, -1.3, 1.6],
      ["ALL", "Aristocrat Leisure", "Consumer Discretionary", 64, 1.6, 1.4],
      ["JBH", "JB Hi-Fi", "Consumer Discretionary", 91, -0.9, 0.8],
      ["HVN", "Harvey Norman", "Consumer Discretionary", 5, 0.4, 0.7],
      ["REA", "REA Group", "Communication Services", 235, 1.8, 1.5],
      ["TLS", "Telstra", "Communication Services", 4.5, -0.2, 0.8],
      ["SEK", "SEEK", "Communication Services", 24, -1, 1.3],
      ["WTC", "WiseTech Global", "Information Technology", 115, 2.1, 1.7],
      ["CPU", "Computershare", "Information Technology", 31, -0.4, 0.7],
      ["GMG", "Goodman Group", "Real Estate", 35, 1.4, 1.3],
      ["SCG", "Scentre Group", "Real Estate", 3.8, -0.6, 0.8],
      ["SGP", "Stockland", "Real Estate", 5.3, 0.3, 1.1],
      ["TCL", "Transurban", "Industrials", 14, -0.3, 0.9],
      ["BXB", "Brambles", "Industrials", 20, 0.8, 1.2],
      ["QAN", "Qantas", "Industrials", 8, 1.2, 1.5],
      ["APA", "APA Group", "Utilities", 8, -0.7, 1.1],
    ] satisfies [string, string, string, number, number, number][]
  ).map(([code, name, sector, price, change, volume]) => ({
    code,
    name,
    sector,
    price,
    change,
    volume,
    etf: false,
  })),
  {
    code: "VAS",
    name: "Vanguard Australian Shares",
    sector: "Australian broad market",
    price: 102.4,
    change: 0.86,
    volume: 1.2,
    etf: true,
  },
  {
    code: "A200",
    name: "Betashares Australia 200",
    sector: "Australian broad market",
    price: 138,
    change: 0.85,
    volume: 1.1,
    etf: true,
  },
  {
    code: "IOZ",
    name: "iShares Core S&P/ASX 200",
    sector: "Australian broad market",
    price: 34,
    change: 0.86,
    volume: 1.1,
    etf: true,
  },
  {
    code: "IVV",
    name: "iShares S&P 500",
    sector: "US broad market",
    price: 65,
    change: 0.5,
    volume: 0.9,
    etf: true,
  },
  {
    code: "NDQ",
    name: "Betashares Nasdaq 100",
    sector: "US growth / technology",
    price: 48,
    change: 1.8,
    volume: 1.4,
    etf: true,
  },
  {
    code: "VGS",
    name: "Vanguard International Shares",
    sector: "Global developed markets",
    price: 142,
    change: 0.6,
    volume: 1,
    etf: true,
  },
  {
    code: "ETHI",
    name: "Betashares Global Sustainability Leaders",
    sector: "Global screened equities",
    price: 16,
    change: 0.4,
    volume: 0.8,
    etf: true,
  },
];
export const SECTORS = [
  ["Information Technology", 2.73],
  ["Materials", 1.45],
  ["Energy", 1.12],
  ["Financials", 0.42],
  ["Consumer Discretionary", 0.6],
  ["Consumer Staples", 0.2],
  ["Health Care", -0.7],
  ["Industrials", 0.35],
  ["Real Estate", -0.3],
  ["Utilities", 0.1],
  ["Communication Services", -0.15],
] as const;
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
export function sampleVolume(code: string, day: number) {
  const index = INSTRUMENTS.findIndex((i) => i.code === code);
  const base = INSTRUMENTS[index];
  if (!base) return undefined;
  const shares = sampleShares(index, base, day);
  const averageShares =
    Array.from({ length: 20 }, (_, offset) => sampleShares(index, base, day - offset - 1)).reduce(
      (a, b) => a + b,
      0,
    ) / 20;
  return { shares, averageShares, volume: Number((shares / averageShares).toFixed(2)) };
}
export function quote(code: string, day: number) {
  const base = INSTRUMENTS.find((i) => i.code === code);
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
    volume: sampleVolume(code, day)?.volume ?? base.volume,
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
