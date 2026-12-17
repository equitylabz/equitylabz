import { INSTRUMENTS, quote, QUADRANTS } from "./demo-market";
import { isCoreEtf } from "./watchlist-data";
import type { RadarSnapshot } from "./demo-radar";
import { ACTIVITY_XP, isActivityKey } from "./decks/learning-activities";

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
  // The simulated day an order filled on the spot. Older fills settled at placedDay + 1.
  filledDay?: number;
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
    ACTIVITY_XP;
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
const NO_PRICE = "No closing price was available for this instrument.";

/**
 * Settle one order straight away at the latest closing price supplied.
 *
 * The simulated day does not move. The same cash, thesis, quadrant and 20%
 * single-company checks apply; an order that fails them is recorded as rejected
 * with its reason and leaves cash and holdings untouched.
 */
export function fillNow(
  state: DemoState,
  order: Order,
  price: number | undefined,
  equity?: number,
): DemoState {
  const valid = price !== undefined && Number.isFinite(price) && price > 0;
  const error = valid ? orderError(state, order, price, equity) : NO_PRICE;
  const settled: Order =
    error || !valid
      ? { ...order, status: "rejected", reason: error ?? NO_PRICE }
      : { ...order, status: "filled", fillPrice: price, filledDay: state.day };
  const orders = state.orders.some((item) => item.id === order.id)
    ? state.orders.map((item) => (item.id === order.id ? settled : item))
    : [...state.orders, settled];
  if (settled.status !== "filled" || !valid) return { ...state, orders };
  const direction = order.side === "buy" ? 1 : -1;
  return {
    ...state,
    cash: Number((state.cash - direction * order.quantity * price).toFixed(2)),
    holdings: {
      ...state.holdings,
      [order.code]: (state.holdings[order.code] ?? 0) + direction * order.quantity,
    },
    orders,
  };
}

/** Settle every order still waiting from the old queue, oldest first, rechecking after each. */
export function fillPendingNow(
  state: DemoState,
  priceOf: (code: string) => number | undefined,
  equityOf?: (state: DemoState) => number,
): DemoState {
  return state.orders
    .filter((order) => order.status === "pending")
    .reduce((next, order) => fillNow(next, order, priceOf(order.code), equityOf?.(next)), state);
}

/** The simulated day a filled order entered the portfolio. */
export const fillDay = (order: Order) => order.filledDay ?? order.placedDay + 1;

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
