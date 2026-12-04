import { type DemoState } from "./demo-engine";
import { INSTRUMENTS, quote } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";

export const INTERACTIVE_MODULES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export function diversificationBreakdown(state: DemoState, prices: Record<string, number> = {}) {
  const priceFor = (code: string) => prices[code] ?? quote(code, state.day)?.price ?? 0;
  const positions = Object.entries(state.holdings)
    .filter(([, shares]) => shares > 0)
    .map(([code, shares]) => ({
      code,
      etf: INSTRUMENTS.find((item) => item.code === code)?.etf ?? false,
      core: isCoreEtf(code),
      value: shares * priceFor(code),
    }));
  const invested = positions.reduce((sum, position) => sum + position.value, 0);
  const value = state.cash + invested;
  if (value <= 0 || invested <= 0)
    return {
      score: 0,
      corePoints: 0,
      spreadPoints: 0,
      investedPoints: 0,
      capBreach: false,
      corePercent: 0,
      maxCompanyPercent: 0,
    };
  const core = positions
    .filter((position) => position.core)
    .reduce((sum, position) => sum + position.value, 0);
  const companies = positions.filter((position) => !position.etf);
  const maxCompanyPercent = Math.max(
    0,
    ...companies.map((position) => (position.value / value) * 100),
  );
  const capBreach = maxCompanyPercent > 20 + 0.000001;
  const hhi = positions.reduce((sum, position) => sum + (position.value / invested) ** 2, 0);
  const balance = positions.length > 1 ? Math.max(0, (1 - hhi) / (1 - 1 / positions.length)) : 0;
  const spreadPoints = capBreach
    ? 0
    : companies.length === 0 && core > 0
      ? 30
      : (Math.min(positions.length, 4) / 4) * 15 + balance * 15;
  const corePoints = Math.min(core / value / 0.4, 1) * 40;
  const investedPoints = (invested / value) * 30;
  return {
    score: Math.round(corePoints + spreadPoints + investedPoints),
    corePoints,
    spreadPoints,
    investedPoints,
    capBreach,
    corePercent: (core / value) * 100,
    maxCompanyPercent,
  };
}
export function diversificationHealth(state: DemoState, prices: Record<string, number> = {}) {
  return diversificationBreakdown(state, prices).score;
}
export function superScenario(salary: number, annualReturn: number, annualFee: number) {
  let balance = 0;
  const contribution = salary * 0.12;
  return Array.from({ length: 40 }, (_, i) => {
    balance = balance * (1 + annualReturn / 100) * (1 - annualFee / 100) + contribution;
    return { year: i + 1, balance, contributions: contribution * (i + 1) };
  });
}
export function remainingBuyLots(state: DemoState) {
  const lots: { id: string; code: string; remaining: number }[] = [];
  for (const order of state.orders) {
    if (order.status !== "filled") continue;
    if (order.side === "buy")
      lots.push({ id: order.id, code: order.code, remaining: order.quantity });
    else {
      let sold = order.quantity;
      for (const lot of lots) {
        if (lot.code !== order.code || sold <= 0) continue;
        const used = Math.min(sold, lot.remaining);
        lot.remaining -= used;
        sold -= used;
      }
    }
  }
  return Object.fromEntries(lots.map((lot) => [lot.id, lot.remaining]));
}
