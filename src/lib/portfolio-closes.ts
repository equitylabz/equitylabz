import type { DemoState } from "./demo-engine";
import { portfolioMetrics, type PortfolioFeed } from "./portfolio";

/** Feed labels are en-AU closing dates, not the device's simulated day. */
export function closeDateKey(label: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) return label;
  const match = /^(?:[A-Za-z]{3},?\s+)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(label.trim());
  if (!match) return null;
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(match[2] ?? "");
  if (month < 0) return null;
  const key = `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
  const date = new Date(`${key}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key ? key : null;
}

/** No sample prices can enter a recorded account close. */
export function portfolioCloseSnapshot(state: DemoState, feed: PortfolioFeed, previousEquity?: number) {
  const codes = Object.entries(state.holdings).filter(([, qty]) => qty > 0).map(([code]) => code);
  if (codes.some(code => !feed.quotes[code] || feed.sampleCodes?.includes(code))) return null;
  const close_date = closeDateKey(feed.closeDate);
  if (!close_date) return null;
  const metrics = portfolioMetrics(state, feed);
  const day_change = previousEquity === undefined ? 0 : metrics.value - previousEquity;
  return {
    close_date, close_label: feed.closeDate,
    equity: metrics.value, invested: metrics.invested, cash: state.cash,
    day_change, day_percent: previousEquity && previousEquity > 0 ? day_change / previousEquity * 100 : 0,
    total_profit: metrics.totalProfit,
    quotes: Object.fromEntries(codes.map(code => [code, feed.quotes[code]])),
  };
}
