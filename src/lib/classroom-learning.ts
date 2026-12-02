import { coreValue, totalValue, type DemoState } from "./demo-engine";
import { INSTRUMENTS, quote } from "./demo-market";

export const INTERACTIVE_MODULES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export function diversificationHealth(state: DemoState) {
  const value = totalValue(state);
  if (value <= 0) return 0;
  const coreShare = coreValue(state) / value;
  const companies = INSTRUMENTS.filter((i) => !i.etf).map(
    (i) => ((state.holdings[i.code] ?? 0) * (quote(i.code, state.day)?.price ?? 0)) / value,
  );
  const investedShare = (value - state.cash) / value;
  if (investedShare <= 0) return 0;
  if (companies.some((weight) => weight > 0.2 + 0.000001)) return 0;
  return Math.round(Math.min(coreShare / 0.4, 1) * 60 + Math.min(investedShare, 1) * 40);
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
