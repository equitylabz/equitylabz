import { coreValue, fillDay, totalValue, type DemoState, type Order } from "./demo-engine";
import { quote } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";

export const THESIS_STARTERS = [
  { label: "Quadrant evidence", key: "quadrant" },
  { label: "Relative volume", key: "volume" },
  { label: "Sector context", key: "sector" },
  { label: "ETF diversification", key: "core" },
] as const;
export function thesisPhrase(code: string, day: number, key: string) {
  const i = quote(code, day);
  if (!i) return "";
  if (key === "volume")
    return `Relative volume is ${i.volume.toFixed(2)}× the 20-close average; activity alone does not predict direction.`;
  if (key === "sector")
    return `I will compare ${i.code} with its ${i.sector} peers before explaining this move.`;
  if (key === "core")
    return i.etf
      ? `I am testing how ${i.code} affects my virtual ETF core; fund overlap and market risk remain.`
      : `I will compare this company exposure with a diversified ETF core.`;
  return `I observe ${i.change.toFixed(2)}% price movement in ${i.code}; I will check relative volume and revisit the evidence after three closes.`;
}
export function appendThesis(current: string, phrase: string) {
  if (!phrase || current.includes(phrase)) return current;
  return `${current.trim()}${current.trim() ? " " : ""}${phrase}`.slice(0, 500);
}
export function capStatus(state: DemoState, code: string, quantity: number, side: Order["side"]) {
  const i = quote(code, state.day);
  const equity = totalValue(state);
  if (!i || !Number.isSafeInteger(quantity) || quantity < 1 || equity <= 0)
    return { valid: false, exempt: false, weight: 0, warning: false };
  const shares = Math.max(0, (state.holdings[code] ?? 0) + (side === "buy" ? quantity : -quantity));
  const weight = ((shares * i.price) / equity) * 100;
  return { valid: true, exempt: i.etf, weight, warning: !i.etf && weight > 20 + 0.00001 };
}
export function allocation(state: DemoState) {
  const equity = totalValue(state);
  const core = coreValue(state);
  // Every ETF outside the broad core list is a focused ETF, never a company.
  const focused = Object.entries(state.holdings).reduce((sum, [code, qty]) => {
    const i = quote(code, state.day);
    return sum + (i?.etf && !isCoreEtf(code) ? qty * i.price : 0);
  }, 0);
  const companies = Math.max(0, equity - core - focused - state.cash);
  const percent = (value: number) => (equity > 0 ? (value / equity) * 100 : 0);
  return [
    { name: "Core ETFs", value: core, percent: percent(core) },
    { name: "Companies", value: companies, percent: percent(companies) },
    { name: "Virtual cash", value: state.cash, percent: percent(state.cash) },
    { name: "Focused ETFs", value: focused, percent: percent(focused) },
  ];
}
/** Replay only executed fills. Pending/rejected orders never alter historic equity. */
export function equityHistory(state: DemoState) {
  let cash = 10000;
  let benchmark = 10000;
  const holdings: Record<string, number> = {};
  const fills = state.orders.filter((o) => o.status === "filled" && o.fillPrice !== undefined);
  return Array.from({ length: state.day + 1 }, (_, day) => {
    for (const o of fills.filter((o) => fillDay(o) === day)) {
      const direction = o.side === "buy" ? 1 : -1;
      cash = Number((cash - direction * o.quantity * (o.fillPrice ?? 0)).toFixed(2));
      holdings[o.code] = (holdings[o.code] ?? 0) + direction * o.quantity;
    }
    if (day > 0) benchmark *= 1 + (0.35 + Math.sin(day * 0.7) * 0.6) / 100;
    const equity =
      cash +
      Object.entries(holdings).reduce(
        (sum, [code, qty]) => sum + qty * (quote(code, day)?.price ?? 0),
        0,
      );
    return {
      day,
      equity,
      benchmark,
      portfolioReturn: (equity / 10000 - 1) * 100,
      benchmarkReturn: (benchmark / 10000 - 1) * 100,
    };
  });
}
export function aestDate(date: Date) {
  return new Date(date.getTime() + 10 * 3600000).toISOString().slice(0, 10);
}
export function recordPulse(days: string[], today: string) {
  return [...new Set([...days, today])].sort().slice(-366);
}
export function pulseStreak(days: string[], today: string) {
  const set = new Set(days);
  let cursor = new Date(`${today}T00:00:00Z`);
  if (!set.has(today)) cursor = new Date(cursor.getTime() - 86400000);
  let streak = 0;
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  return streak;
}
