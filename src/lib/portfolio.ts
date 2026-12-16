import { INSTRUMENTS, money, quote } from "./demo-market";
import { fillDay, orderError, type DemoState, type Order } from "./demo-engine";
import { sampleIndex } from "./market-feed";
import { isCoreEtf } from "./watchlist-data";

export type FeedSource = "live" | "cached" | "sample";
export type PortfolioQuote = { price: number; change: number };
export type PortfolioFeed = {
  closeDate: string;
  index: { level: number; change: number; date: string };
  quotes: Record<string, PortfolioQuote>;
  sampleCodes?: string[];
  history?: { date: string; equity: number }[];
};

export const PORTFOLIO_RANGES = [
  { key: "1d", label: "1 day", days: 1 },
  { key: "1m", label: "1 month", days: 21 },
  { key: "3m", label: "3 months", days: 63 },
  { key: "6m", label: "6 months", days: 126 },
  { key: "1y", label: "1 year", days: 252 },
  { key: "all", label: "All", days: 252 },
] as const;
export type PortfolioRange = (typeof PORTFOLIO_RANGES)[number]["key"];

export function portfolioCloseLabel(day: number) {
  const date = new Date("2026-12-03T00:00:00Z");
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

export function samplePortfolioFeed(day: number): PortfolioFeed {
  const index = sampleIndex(day);
  return {
    closeDate: portfolioCloseLabel(day),
    index: { level: index.level, change: index.change, date: portfolioCloseLabel(day) },
    quotes: Object.fromEntries(
      INSTRUMENTS.map((instrument) => {
        const current = quote(instrument.code, day);
        return [
          instrument.code,
          { price: current?.price ?? instrument.price, change: current?.change ?? 0 },
        ];
      }),
    ),
  };
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
export function isPortfolioFeed(value: unknown): value is PortfolioFeed {
  if (!value || typeof value !== "object") return false;
  const feed = value as PortfolioFeed;
  return (
    typeof feed.closeDate === "string" &&
    !!feed.index &&
    isNumber(feed.index.level) &&
    isNumber(feed.index.change) &&
    typeof feed.index.date === "string" &&
    !!feed.quotes &&
    Object.values(feed.quotes).every(
      (item) => isNumber(item.price) && item.price >= 0 && isNumber(item.change),
    )
  );
}

export function sourceLabel(source: FeedSource) {
  return source === "live" ? "CLOSE" : source === "cached" ? "CACHED" : "SAMPLE";
}

export function completePortfolioFeed(feed: PortfolioFeed, day: number): PortfolioFeed {
  const sample = samplePortfolioFeed(day);
  return { ...feed, quotes: { ...sample.quotes, ...feed.quotes }, sampleCodes: Object.keys(sample.quotes).filter(code => !feed.quotes[code]) };
}
export function portfolioQuoteSource(feed: PortfolioFeed, code: string, source: FeedSource): FeedSource {
  return !feed.quotes[code] || feed.sampleCodes?.includes(code) ? "sample" : source;
}

export type HoldingRow = {
  code: string;
  name: string;
  etf: boolean;
  shares: number;
  price: number;
  dayChange: number;
  dayPercent: number;
  value: number;
  weight: number;
  buyPrice?: number;
  returnValue?: number;
  returnPercent?: number;
  thesis: string;
  overCap: boolean;
};

export function averageBuyPrice(state: DemoState, code: string) {
  const lots: { shares: number; price: number }[] = [];
  const ordered = state.orders
    .filter(
      (order) => order.code === code && order.status === "filled" && order.fillPrice !== undefined,
    )
    .sort((a, b) => a.placedDay - b.placedDay);
  for (const order of ordered) {
    if (order.side === "buy") lots.push({ shares: order.quantity, price: order.fillPrice ?? 0 });
    else {
      let remaining = order.quantity;
      for (const lot of lots) {
        const used = Math.min(remaining, lot.shares);
        lot.shares -= used;
        remaining -= used;
        if (!remaining) break;
      }
    }
  }
  const shares = lots.reduce((sum, lot) => sum + lot.shares, 0);
  const cost = lots.reduce((sum, lot) => sum + lot.shares * lot.price, 0);
  return shares > 0 ? cost / shares : undefined;
}

export function holdingRows(state: DemoState, feed: PortfolioFeed): HoldingRow[] {
  const equity = portfolioMetrics(state, feed).value;
  return Object.entries(state.holdings)
    .filter(([, shares]) => shares > 0)
    .map(([code, shares]) => {
      const instrument = INSTRUMENTS.find((item) => item.code === code);
      const current = feed.quotes[code] ?? { price: quote(code, state.day)?.price ?? 0, change: 0 };
      const previous = current.price / (1 + current.change / 100);
      const value = shares * current.price;
      const buyPrice = averageBuyPrice(state, code);
      const thesis =
        [...state.orders].reverse().find((order) => order.code === code && order.thesis.trim())
          ?.thesis ?? "No saved thesis yet.";
      return {
        code,
        name: instrument?.name ?? code,
        etf: instrument?.etf ?? false,
        shares,
        price: current.price,
        dayChange: shares * (current.price - previous),
        dayPercent: current.change,
        value,
        weight: equity > 0 ? (value / equity) * 100 : 0,
        ...(buyPrice === undefined
          ? {}
          : {
              buyPrice,
              returnValue: (current.price - buyPrice) * shares,
              returnPercent: (current.price / buyPrice - 1) * 100,
            }),
        thesis,
        overCap: !instrument?.etf && equity > 0 && value / equity > 0.2 + 0.000001,
      };
    });
}

export function positionsMarketValue(rows: HoldingRow[]) {
  const value = rows.reduce((sum, row) => sum + row.value, 0);
  const costAvailable = rows.length > 0 && rows.every((row) => row.buyPrice !== undefined);
  const cost = costAvailable
    ? rows.reduce((sum, row) => sum + (row.buyPrice ?? 0) * row.shares, 0)
    : undefined;
  const gain = cost === undefined ? undefined : value - cost;
  const gainPercent = cost === undefined || cost <= 0 || gain === undefined
    ? undefined
    : (gain / cost) * 100;
  return { value, cost, gain, gainPercent };
}

export function portfolioMetrics(state: DemoState, feed: PortfolioFeed) {
  const invested = Object.entries(state.holdings).reduce(
    (sum, [code, shares]) =>
      sum + shares * (feed.quotes[code]?.price ?? quote(code, state.day)?.price ?? 0),
    0,
  );
  const value = state.cash + invested;
  const dayChange = Object.entries(state.holdings).reduce((sum, [code, shares]) => {
    const current = feed.quotes[code] ?? { price: quote(code, state.day)?.price ?? 0, change: 0 };
    const previous = current.price / (1 + current.change / 100);
    return sum + shares * (current.price - previous);
  }, 0);
  const previousValue = value - dayChange;
  const dayPercent = previousValue > 0 ? dayChange / previousValue * 100 : 0;
  return { value, dayChange, dayPercent, totalProfit: value - 10000, cash: state.cash, invested };
}

export function portfolioHistory(
  state: DemoState,
  feed: PortfolioFeed,
  rangeKey: PortfolioRange,
  liveHistory?: { date: string; equity: number }[],
) {
  const range = PORTFOLIO_RANGES.find((item) => item.key === rangeKey) ?? PORTFOLIO_RANGES[3];
  if (liveHistory?.length) {
    const visible = rangeKey === "all" ? liveHistory : liveHistory.slice(-(range.days + 1));
    return visible.map((point) => ({ date: point.date, equity: point.equity }));
  }
  const points = rangeKey === "all" ? Math.max(2, state.day + 1) : range.days + 1;
  return Array.from({ length: points }, (_, index) => {
    const offset = points - 1 - index;
    const historicalDay = state.day - offset;
    let cash = 10000;
    const holdings: Record<string, number> = {};
    for (const order of state.orders) {
      if (
        order.status !== "filled" ||
        order.fillPrice === undefined ||
        fillDay(order) > historicalDay
      )
        continue;
      const direction = order.side === "buy" ? 1 : -1;
      cash -= direction * order.quantity * order.fillPrice;
      holdings[order.code] = (holdings[order.code] ?? 0) + direction * order.quantity;
    }
    const equity =
      cash +
      Object.entries(holdings).reduce((sum, [code, shares]) => {
        if (offset === 0 && feed.quotes[code]) return sum + shares * feed.quotes[code].price;
        return sum + shares * (quote(code, historicalDay)?.price ?? 0);
      }, 0);
    return { date: portfolioCloseLabel(historicalDay), equity: Number(equity.toFixed(2)) };
  });
}

export function allocationGap(state: DemoState, feed: PortfolioFeed) {
  const value = portfolioMetrics(state, feed).value;
  const core = Object.entries(state.holdings).reduce((sum, [code, shares]) => {
    const instrument = INSTRUMENTS.find((item) => item.code === code);
    return sum + (instrument && isCoreEtf(code) ? shares * (feed.quotes[code]?.price ?? 0) : 0);
  }, 0);
  const percent = value > 0 ? (core / value) * 100 : 0;
  return { core, percent, target: value * 0.4, gap: Math.max(0, value * 0.4 - core) };
}

export function thesisFeedback(thesis: string) {
  const checks = [
    {
      key: "business",
      label: "About the company or business, not just its price",
      present: /company|business|products?|services?|customers?|revenue|earnings|profit|cash flow|sector|etf|fund|diversif/i.test(thesis),
    },
    {
      key: "risk",
      label: "Names a specific risk",
      present: /risk|uncertain|unknown|could fall|might|challenge|debt|competition|regulat|commodity|concentration/i.test(thesis),
    },
    {
      key: "evidence",
      label: "Gives a reason or evidence",
      present: /because|evidence|since|due to|relative volume|rvol|volume|sector|peer|earnings|revenue|diversif/i.test(thesis),
    },
  ];
  const score = checks.filter((check) => check.present).length;
  const missing = checks.find((check) => !check.present)?.key;
  return {
    score,
    checks,
    question:
      score === 3
        ? "What new evidence would change your interpretation?"
        : missing === "business"
          ? "What does the company or fund do, and why does that matter to your idea?"
          : missing === "risk"
            ? "What is one specific risk that could weaken your reasoning?"
            : "What evidence supports your explanation?",
  };
}

export function samplePortfolioState(): DemoState {
  const fills: Order[] = [
    {
      id: "sample-bhp",
      code: "BHP",
      quantity: 40,
      side: "buy",
      thesis:
        "BHP shows expansion with strong relative volume, but I will review concentration and sector evidence at the next close.",
      quadrant: "High-Conviction Expansion",
      placedDay: -3,
      status: "filled",
      fillPrice: 52,
    },
    {
      id: "sample-vas",
      code: "VAS",
      quantity: 30,
      side: "buy",
      thesis:
        "VAS adds a broad Australian ETF core because I want diversification, while accepting market risk and checking fund overlap.",
      quadrant: "High-Conviction Expansion",
      placedDay: -3,
      status: "filled",
      fillPrice: 95,
    },
    {
      id: "sample-csl",
      code: "CSL",
      quantity: 5,
      side: "buy",
      thesis:
        "CSL is in consolidation with lower relative volume, so I will review whether new health-care evidence changes my explanation.",
      quadrant: "Orderly Consolidation",
      placedDay: -2,
      status: "filled",
      fillPrice: 230.4,
    },
  ];
  return { ...sampleStateBase(), orders: [...fills, sampleRejectedOrder()] };
}

function sampleStateBase(): DemoState {
  return {
    pulseDays: [],
    day: 0,
    cash: 3918,
    holdings: { BHP: 40, VAS: 30, CSL: 5 },
    watchlist: [],
    orders: [],
    scores: {},
    reflections: {},
  };
}

export function sampleRejectedOrder(): Order {
  return {
    id: "sample-rejected-cba",
    code: "CBA",
    quantity: 60,
    side: "buy",
    thesis: "I noticed heavy trading and wanted to investigate concentration.",
    quadrant: "High-Conviction Expansion",
    placedDay: -1,
    status: "rejected",
    reason:
      "Rejected: 60 CBA shares would cost about $9,504—roughly 95% of a $10,000 portfolio in one company, far over the 20% cap. Lesson: activity is not a reason to concentrate.",
  };
}

export function readinessMessage(
  state: DemoState,
  draft: Pick<Order, "code" | "quantity" | "side" | "thesis" | "quadrant">,
  price?: number,
  equity?: number,
) {
  const missing: string[] = [];
  if (
    !/^[.!?]$/.test(draft.thesis.trim().slice(-1)) ||
    draft.thesis.trim().length < 20 ||
    !draft.thesis.trim().includes(" ")
  )
    missing.push("write one full thesis sentence ending in punctuation");
  if (!draft.quadrant) missing.push("pick the Radar quadrant you observed");
  if (missing.length) return `Not ready yet — ${missing.join("; ")}.`;
  const error = orderError(state, draft, price, equity);
  return error ? `Not ready yet — ${error}` : "Ready to place at the latest closing price.";
}

export { money };
