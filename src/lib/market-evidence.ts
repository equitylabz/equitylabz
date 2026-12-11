export type MarketFinancials = {
  asOf: string;
  source: string;
  marketCap?: number | null;
  trailingPE?: number | null;
  dividendYield?: number | null;
  fiftyTwoWeekLow?: number | null;
  fiftyTwoWeekHigh?: number | null;
  totalAssets?: number | null;
  expenseRatio?: number | null;
};
export type CompanyAnnouncement = { date: string; headline: string; source: string; url: string; snippet?: string };
export function safeMarketUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}
export function isFinancials(value: unknown): value is MarketFinancials {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v["asOf"] === "string" && typeof v["source"] === "string" &&
    ["marketCap", "trailingPE", "dividendYield", "fiftyTwoWeekLow", "fiftyTwoWeekHigh", "totalAssets", "expenseRatio"].every(key =>
      v[key] == null || (typeof v[key] === "number" && Number.isFinite(v[key])));
}
export function isAnnouncement(value: unknown): value is CompanyAnnouncement {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v["date"] === "string" && typeof v["headline"] === "string" &&
    typeof v["source"] === "string" && Boolean(safeMarketUrl(v["url"]));
}