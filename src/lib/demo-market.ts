export type Instrument = { code: string; name: string; sector: string; price: number; change: number; volume: number; etf: boolean };
/** Illustrative classroom quotes, not verified market observations. */
export const INSTRUMENTS: Instrument[] = [
  { code: "BHP", name: "BHP Group", sector: "Materials", price: 43.2, change: 1.45, volume: 1.6, etf: false },
  { code: "CBA", name: "Commonwealth Bank", sector: "Financials", price: 158.4, change: 0.42, volume: 0.8, etf: false },
  { code: "CSL", name: "CSL Limited", sector: "Health Care", price: 271.6, change: -0.7, volume: 0.7, etf: false },
  { code: "WDS", name: "Woodside Energy", sector: "Energy", price: 26.8, change: -1.2, volume: 1.5, etf: false },
  { code: "XRO", name: "Xero", sector: "Information Technology", price: 164.2, change: 2.73, volume: 1.9, etf: false },
  { code: "WES", name: "Wesfarmers", sector: "Consumer Discretionary", price: 73.4, change: 0.6, volume: 0.9, etf: false },
  { code: "VAS", name: "Vanguard Australian Shares", sector: "Australian broad market", price: 104, change: 0.86, volume: 1.2, etf: true },
  { code: "A200", name: "Betashares Australia 200", sector: "Australian broad market", price: 138, change: 0.85, volume: 1.1, etf: true },
  { code: "IOZ", name: "iShares Core S&P/ASX 200", sector: "Australian broad market", price: 34, change: 0.86, volume: 1.1, etf: true },
  { code: "IVV", name: "iShares S&P 500", sector: "US broad market", price: 65, change: 0.5, volume: 0.9, etf: true },
  { code: "NDQ", name: "Betashares Nasdaq 100", sector: "US growth / technology", price: 48, change: 1.8, volume: 1.4, etf: true },
  { code: "VGS", name: "Vanguard International Shares", sector: "Global developed markets", price: 142, change: 0.6, volume: 1, etf: true },
  { code: "ETHI", name: "Betashares Global Sustainability Leaders", sector: "Global screened equities", price: 16, change: 0.4, volume: 0.8, etf: true },
];
export const SECTORS = [
  ["Information Technology", 2.73], ["Materials", 1.45], ["Energy", 1.12], ["Financials", 0.42],
  ["Consumer Discretionary", 0.6], ["Consumer Staples", 0.2], ["Health Care", -0.7],
  ["Industrials", 0.35], ["Real Estate", -0.3], ["Utilities", 0.1], ["Communication Services", -0.15],
] as const;
export const QUADRANTS = ["High-Conviction Expansion", "Low-Volume Drift", "Orderly Consolidation", "Heavy Selling Pressure"] as const;
export function quadrant(change: number, volume: number) {
  return change >= 0 ? (volume >= 1 ? QUADRANTS[0] : QUADRANTS[1]) : (volume < 1 ? QUADRANTS[2] : QUADRANTS[3]);
}
export function quote(code: string, day: number) {
  const base = INSTRUMENTS.find((i) => i.code === code);
  if (!base) return undefined;
  const change = day === 0 ? base.change : Number((base.change * Math.cos(day * 1.7)).toFixed(2));
  let price = base.price;
  for (let d = 1; d <= day; d++) price *= 1 + base.change * Math.cos(d * 1.7) / 100;
  return { ...base, price: Number(price.toFixed(2)), change, volume: Number(Math.max(0.3, base.volume + Math.sin(day) * 0.3).toFixed(2)) };
}
export function sessionLabel(day: number) {
  const date = new Date("2026-11-27T00:00:00Z");
  for (let i = 0; i < day; i++) {
    date.setUTCDate(date.getUTCDate() + 1);
    while (date.getUTCDay() === 0 || date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
export const money = (value: number) => value.toLocaleString("en-AU", { style: "currency", currency: "AUD" });