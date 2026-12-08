import { INSTRUMENTS, quote, QUADRANTS } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";
import type { RadarSnapshot } from "./demo-radar";
import { isActivityKey } from "./decks/learning-activities";

export type Order = {
  id: string;
  code: string;
  quantity: number;
  side: "buy" | "sell";
  thesis: string;
  quadrant: string;
  placedDay: number;
  status: "pending" | "filled" | "rejected" | "cancelled";
  fillPrice?: number;
  reason?: string;
  radar?: RadarSnapshot;
  review?: string;
};
export type DemoState = {
  pulseDays?: string[];
  // The closing session already applied by the nightly auto-close, if any.
  lastCloseDate?: string;
  day: number;
  cash: number;
  holdings: Record<string, number>;
  watchlist: string[];
  orders: Order[];
  scores: Record<string, number>;
  reflections: Record<string, string>;
};
export const initialDemo = (): DemoState => ({
  pulseDays: [],
  day: 0,
  cash: 10000,
  holdings: {},
  watchlist: [],
  orders: [],
  scores: {},
  reflections: {},
});
export const demoXp = (state: DemoState) =>
  Object.values(state.scores).filter((s) => s >= 2).length * 100 +
  Object.entries(state.reflections).filter(
    ([key, value]) => isActivityKey(key) && value === "earned",
  ).length *
    25;
export function recordScore(state: DemoState, module: number, score: number): DemoState {
  if (
    !Number.isInteger(module) ||
    module < 1 ||
    module > 10 ||
    !Number.isInteger(score) ||
    score < 0 ||
    score > 3
  )
    return state;
  return {
    ...state,
    scores: { ...state.scores, [module]: Math.max(score, state.scores[String(module)] ?? 0) },
  };
}
export function totalValue(state: DemoState) {
  return (
    state.cash +
    Object.entries(state.holdings).reduce(
      (sum, [code, qty]) => sum + qty * (quote(code, state.day)?.price ?? 0),
      0,
    )
  );
}
export function coreValue(state: DemoState) {
  return INSTRUMENTS.filter((i) => isCoreEtf(i.code)).reduce(
    (sum, i) => sum + (state.holdings[i.code] ?? 0) * (quote(i.code, state.day)?.price ?? 0),
    0,
  );
}
export function missionComplete(state: DemoState, module: number) {
  if (module === 1)
    return (
      state.watchlist.filter((c) => INSTRUMENTS.some((i) => i.code === c && !i.etf)).length >= 3
    );
  if (module === 2) return coreValue(state) >= 4000;
  if (module === 5)
    return state.orders.some((o) => o.status === "filled" && o.thesis.trim().length > 0);
  if (module === 8) return Boolean(state.reflections["super-scenario"]);
  if (module === 10) return (state.scores["10"] ?? 0) >= 2;
  return false;
}
export function orderError(
  state: DemoState,
  order: Pick<Order, "code" | "quantity" | "side" | "thesis" | "quadrant">,
  price?: number,
  equityOverride?: number,
): string | null {
  const instrument = quote(order.code, state.day);
  if (!instrument) return "Choose an available ASX company or ETF.";
  if (!Number.isSafeInteger(order.quantity) || order.quantity <= 0)
    return "Enter a positive whole number of shares.";
  const thesis = order.thesis.trim();
  if (thesis.length < 20 || !thesis.includes(" ") || !/[.!?]$/.test(thesis))
    return "Write one full thesis sentence of at least 20 characters, ending in punctuation.";
  if (!QUADRANTS.some((q) => q === order.quadrant))
    return "Choose the Radar quadrant you observed.";
  const cost = order.quantity * (price ?? instrument.price);
  if (order.side === "sell")
    return order.quantity > (state.holdings[order.code] ?? 0)
      ? "You cannot sell more shares than you hold."
      : null;
  if (cost > state.cash + 0.001) return "There is not enough virtual cash.";
  if (
    !instrument.etf &&
    ((state.holdings[order.code] ?? 0) + order.quantity) * (price ?? instrument.price) >
      (equityOverride ?? totalValue(state)) * 0.2 + 0.001
  )
    return "This order exceeds the 20% single-company cap.";
  return null;
}
export function advanceClose(state: DemoState): DemoState {
  let result: DemoState = {
    ...state,
    day: state.day + 1,
    holdings: { ...state.holdings },
    orders: [],
  };
  for (const order of state.orders) {
    if (order.status !== "pending") {
      result.orders.push(order);
      continue;
    }
    const price = quote(order.code, result.day)?.price;
    const error = price === undefined ? "Instrument unavailable" : orderError(result, order, price);
    if (error || price === undefined) {
      result.orders.push({
        ...order,
        status: "rejected",
        reason: error ?? "Instrument unavailable",
      });
      continue;
    }
    const direction = order.side === "buy" ? 1 : -1;
    result = {
      ...result,
      cash: Number((result.cash - direction * order.quantity * price).toFixed(2)),
      holdings: {
        ...result.holdings,
        [order.code]: (result.holdings[order.code] ?? 0) + direction * order.quantity,
      },
      orders: [...result.orders, { ...order, status: "filled", fillPrice: price }],
    };
  }
  return result;
}

/**
 * Portfolio value using closing prices from the connected feed where the feed
 * supplied one, falling back to the sample quote for instruments it omitted.
 */
export function totalValueWithPrices(
  state: DemoState,
  prices: Record<string, number | undefined>,
): number {
  return (
    state.cash +
    Object.entries(state.holdings).reduce(
      (sum, [code, qty]) => sum + qty * (prices[code] ?? quote(code, state.day)?.price ?? 0),
      0,
    )
  );
}

/**
 * Fill every queued order at the close that just arrived.
 *
 * Same guardrails as the manual Advance to next close button (cash, the 20%
 * single-company cap, thesis and quadrant), but the fill price is the closing
 * price the feed supplied for that session rather than a fictional next-session
 * quote. Running it again for the same session does nothing, so a repeated call
 * cannot double-fill or double-charge an order.
 */
export function advanceCloseWithPrices(
  state: DemoState,
  prices: Record<string, number | undefined>,
  closeDate: string,
): DemoState {
  if (!closeDate || state.lastCloseDate === closeDate) return state;
  let result: DemoState = {
    ...state,
    day: state.day + 1,
    holdings: { ...state.holdings },
    orders: [],
    lastCloseDate: closeDate,
  };
  for (const order of state.orders) {
    if (order.status !== "pending") {
      result.orders.push(order);
      continue;
    }
    const price = prices[order.code];
    const error =
      price === undefined
        ? "No closing price was available for this instrument."
        : orderError(result, order, price, totalValueWithPrices(result, prices));
    if (error || price === undefined) {
      result.orders.push({
        ...order,
        status: "rejected",
        reason: error ?? "No closing price was available for this instrument.",
      });
      continue;
    }
    const direction = order.side === "buy" ? 1 : -1;
    result = {
      ...result,
      cash: Number((result.cash - direction * order.quantity * price).toFixed(2)),
      holdings: {
        ...result.holdings,
        [order.code]: (result.holdings[order.code] ?? 0) + direction * order.quantity,
      },
      orders: [...result.orders, { ...order, status: "filled", fillPrice: price }],
    };
  }
  return result;
}
