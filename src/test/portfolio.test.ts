import { describe, expect, it } from "vitest";
import { initialDemo, orderError, type Order } from "@/lib/demo-engine";
import {
  allocationGap,
  allocationSlices,
  holdingsInDisplayOrder,
  holdingRows,
  observedPortfolioHistory,
  portfolioHistory,
  portfolioMetrics,
  positionsMarketValue,
  readinessMessage,
  samplePortfolioFeed,
  samplePortfolioState,
  thesisFeedback,
} from "@/lib/portfolio";

const validDraft: Pick<Order, "code" | "quantity" | "side" | "thesis" | "quadrant"> = {
  code: "BHP",
  quantity: 1,
  side: "buy",
  thesis: "Price and volume expanded, but I will review sector evidence and uncertainty.",
  quadrant: "High-Conviction Expansion",
};

describe("Portfolio redesign calculations", () => {
  it("totals market value and cost-weighted return since bought, excluding cash", () => {
    const state = samplePortfolioState();
    const result = positionsMarketValue(holdingRows(state, samplePortfolioFeed(0)));
    expect(result.value).toBeCloseTo(6564.4, 2);
    expect(result.cost).toBeCloseTo(6082, 2);
    expect(result.gain).toBeCloseTo(482.4, 2);
    expect(result.gainPercent).toBeCloseTo(482.4 / 6082 * 100, 5);
  });
  it("uses remaining purchase lots after a partial sale and can show a loss", () => {
    const state = initialDemo();
    state.holdings = { BHP: 15 };
    state.orders = [
      { ...validDraft, id: "buy-1", quantity: 10, placedDay: 0, status: "filled", fillPrice: 10 },
      { ...validDraft, id: "buy-2", quantity: 10, placedDay: 0, status: "filled", fillPrice: 20 },
      { ...validDraft, id: "sell", side: "sell", quantity: 5, placedDay: 1, status: "filled", fillPrice: 30 },
      { ...validDraft, id: "pending", quantity: 100, placedDay: 2, status: "pending" },
    ];
    const feed = samplePortfolioFeed(0);
    feed.quotes["BHP"] = { price: 15, change: 0 };
    const result = positionsMarketValue(holdingRows(state, feed));
    expect(result.value).toBe(225);
    expect(result.cost).toBeCloseTo(250, 5);
    expect(result.gain).toBeCloseTo(-25, 5);
    expect(result.gainPercent).toBeCloseTo(-10, 5);
  });
  it("does not invent purchase returns for empty or missing-cost positions", () => {
    expect(positionsMarketValue([])).toEqual({ value: 0, cost: undefined, gain: undefined, gainPercent: undefined });
    const state = samplePortfolioState();
    state.orders = state.orders.filter((order) => order.code !== "CSL");
    const result = positionsMarketValue(holdingRows(state, samplePortfolioFeed(0)));
    expect(result.value).toBeCloseTo(6564.4, 2);
    expect(result.gain).toBeUndefined();
    expect(result.gainPercent).toBeUndefined();
  });
  it("keeps the guided sample value, cash, quantities and total profit exactly consistent", () => {
    const state = samplePortfolioState();
    const feed = samplePortfolioFeed(0);
    const metrics = portfolioMetrics(state, feed);
    expect(metrics.value).toBeCloseTo(10482.4, 2);
    expect(metrics.cash).toBe(3918);
    expect(metrics.totalProfit).toBeCloseTo(482.4, 2);
    expect(state.holdings).toEqual({ BHP: 40, VAS: 30, CSL: 5 });
  });
  it("flags BHP at 21.9%, exempts VAS and calculates the real dollar gap to 40% core", () => {
    const state = samplePortfolioState();
    const feed = samplePortfolioFeed(0);
    const rows = holdingRows(state, feed);
    expect(rows.find((row) => row.code === "BHP")?.weight).toBeCloseTo(21.9, 1);
    expect(rows.find((row) => row.code === "BHP")?.overCap).toBe(true);
    expect(rows.find((row) => row.code === "VAS")?.overCap).toBe(false);
    expect(allocationGap(state, feed).percent).toBeCloseTo(29.3, 1);
    expect(allocationGap(state, feed).gap).toBeCloseTo(1120.96, 2);
  });
  it("switches chart data and period lengths for all seven ranges without decorative toggles", () => {
    const state = samplePortfolioState();
    const feed = samplePortfolioFeed(0);
    expect(portfolioHistory(state, feed, "1d")).toHaveLength(2);
    expect(portfolioHistory(state, feed, "1w")).toHaveLength(6);
    expect(portfolioHistory(state, feed, "1m")).toHaveLength(22);
    expect(portfolioHistory(state, feed, "3m")).toHaveLength(64);
    const sixMonths = portfolioHistory(state, feed, "6m");
    expect(sixMonths).toHaveLength(127);
    expect(portfolioHistory(state, feed, "1y")).toHaveLength(253);
    expect(portfolioHistory(state, feed, "all")).toHaveLength(2);
    expect(sixMonths[0]?.date).not.toBe(sixMonths.at(-1)?.date);
    expect(sixMonths[0]?.equity).not.toBe(sixMonths.at(-1)?.equity);
    expect(sixMonths.at(-1)?.equity).toBeCloseTo(10482.4, 2);
  });
  it("keeps every filled order in connected history, including 3 December, and excludes other statuses", () => {
    const state = initialDemo();
    state.orders = [
      { ...validDraft, id: "dec-3-bhp", quantity: 10, placedDay: 0, status: "filled", fillPrice: 50 },
      { ...validDraft, id: "dec-3-vas", code: "VAS", quantity: 5, placedDay: 0, status: "filled", fillPrice: 100 },
      { ...validDraft, id: "dec-7-sell", quantity: 2, side: "sell", placedDay: 2, filledDay: 2, status: "filled", fillPrice: 55 },
      { ...validDraft, id: "pending", placedDay: 0, status: "pending" },
      { ...validDraft, id: "rejected", placedDay: 0, status: "rejected" },
    ];
    const feed = samplePortfolioFeed(2);
    feed.closeDate = "Tue 15 Dec 2026";
    feed.quotes["BHP"] = { price: 60, change: 0 };
    feed.quotes["VAS"] = { price: 110, change: 0 };
    const history = observedPortfolioHistory(state, feed, "2026-12-15", [], {
      BHP: [
        { date: "2026-12-03", price: 51, volume: 100 },
        { date: "2026-12-04", price: 52, volume: 100 },
        { date: "2026-12-07", price: 53, volume: 100 },
      ],
      VAS: [
        { date: "2026-12-03", price: 101, volume: 100 },
        { date: "2026-12-04", price: 102, volume: 100 },
        { date: "2026-12-07", price: 103, volume: 100 },
      ],
    });
    expect(history[0]?.dateKey).toBe("2026-12-03");
    expect(history[0]?.fills.map((fill) => fill.id)).toEqual(["dec-3-bhp", "dec-3-vas"]);
    expect(history[0]?.equity).toBe(10015);
    expect(history.find((point) => point.dateKey === "2026-12-07")?.fills.map((fill) => fill.id)).toEqual(["dec-7-sell"]);
    expect(history.at(-1)?.dateKey).toBe("2026-12-15");
    expect(history.flatMap((point) => point.fills)).toHaveLength(3);
    expect(history.flatMap((point) => point.fills).some((fill) => fill.id === "pending" || fill.id === "rejected")).toBe(false);
  });
  it("uses execution prices only as an order-day fallback and preserves recorded closes", () => {
    const state = initialDemo();
    state.orders = [
      { ...validDraft, id: "buy", quantity: 10, placedDay: 0, status: "filled", fillPrice: 50 },
    ];
    const feed = samplePortfolioFeed(2);
    feed.closeDate = "Tue 15 Dec 2026";
    feed.quotes["BHP"] = { price: 50, change: 0 };
    const history = observedPortfolioHistory(state, feed, "2026-12-15", [
      { date: "Tue 8 Dec 2026", dateKey: "2026-12-08", equity: 9876 },
    ], {});
    expect(history[0]).toMatchObject({ dateKey: "2026-12-03", equity: 10000, basis: "fills" });
    expect(history.find((point) => point.dateKey === "2026-12-08")).toMatchObject({ equity: 9876, basis: "recorded" });
    expect(history.at(-1)).toMatchObject({ dateKey: "2026-12-15", basis: "current" });
  });
  it("never adds a sample current price to connected portfolio history", () => {
    const state = initialDemo();
    state.orders = [
      { ...validDraft, id: "buy", quantity: 10, placedDay: 0, status: "filled", fillPrice: 50 },
    ];
    const feed = samplePortfolioFeed(0);
    feed.closeDate = "Tue 15 Dec 2026";
    feed.sampleCodes = ["BHP"];
    const history = observedPortfolioHistory(state, feed, "2026-12-15", [], {});
    expect(history.map((point) => point.dateKey)).toEqual(["2026-12-03"]);
  });
  it("requires both a full sentence and a student-selected quadrant before queueing", () => {
    expect(readinessMessage(initialDemo(), { ...validDraft, thesis: "", quadrant: "" })).toBe(
      "Not ready yet — write one full thesis sentence ending in punctuation; pick the Radar quadrant you observed.",
    );
    expect(readinessMessage(initialDemo(), { ...validDraft, quadrant: "" })).toBe(
      "Not ready yet — pick the Radar quadrant you observed.",
    );
    expect(readinessMessage(initialDemo(), validDraft)).toBe(
      "Ready to place at the latest closing price.",
    );
  });
  it("allows 34 BHP shares ($1,951.60) and blocks 35 ($2,009) at the $10,000 start", () => {
    expect(orderError(initialDemo(), { ...validDraft, quantity: 34 })).toBeNull();
    expect(orderError(initialDemo(), { ...validDraft, quantity: 35 })).toBe(
      "This order exceeds the 20% single-company cap.",
    );
    expect(readinessMessage(initialDemo(), { ...validDraft, quantity: 35 })).toContain(
      "20% single-company cap",
    );
  });
  it("scores thesis evidence out of three and asks a follow-up question", () => {
    const feedback = thesisFeedback(validDraft.thesis);
    expect(feedback.score).toBe(3);
    expect(feedback.question).toContain("change your interpretation");
  });
  it("requires business reasoning rather than a price-only statement", () => {
    expect(thesisFeedback("The price rose 3%. ").checks.find((check) => check.key === "business")?.present).toBe(false);
    expect(thesisFeedback("BHP is a mining business because it produces iron ore, but commodity risk matters.").checks.find((check) => check.key === "business")?.present).toBe(true);
  });
  it("requires a specific risk and gives one risk follow-up", () => {
    const feedback = thesisFeedback("BHP is a mining business because it produces iron ore.");
    expect(feedback.checks.find((check) => check.key === "risk")?.present).toBe(false);
    expect(feedback.question).toBe("What is one specific risk that could weaken your reasoning?");
    expect(feedback.question.split("?")).toHaveLength(2);
  });
  it("requires a reason or evidence and gives one evidence follow-up", () => {
    const feedback = thesisFeedback("BHP is a mining company. Commodity risk matters.");
    expect(feedback.checks.find((check) => check.key === "evidence")?.present).toBe(false);
    expect(feedback.question).toBe("What evidence supports your explanation?");
    expect(feedback.question.split("?")).toHaveLength(2);
  });
  it("includes the rejected 60-share CBA lesson in sample activity", () => {
    const order = samplePortfolioState().orders.find((item) => item.id === "sample-rejected-cba");
    expect(order?.status).toBe("rejected");
    expect(order?.reason).toContain("95%");
    expect(order?.reason).toContain("20% cap");
  });
});

describe("ETF holdings on the Portfolio page", () => {
  const state = {
    ...initialDemo(),
    cash: 284.17,
    holdings: { FMG: 60, ATOM: 60, VAS: 5, ACDC: 9 },
  };
  const feed = samplePortfolioFeed(state.day);

  it("puts every ETF in the allocation, so the groups add up to the portfolio value", () => {
    const split = allocationSlices(state, feed);
    const etfRows = holdingRows(state, feed).filter((row) => row.etf);
    expect(etfRows.map((row) => row.code).sort()).toEqual(["ACDC", "ATOM", "VAS"]);
    expect(split.etfs).toBeCloseTo(etfRows.reduce((sum, row) => sum + row.value, 0), 2);
    expect(allocationGap(state, feed).core).toBeCloseTo(split.etfs, 2);
    expect(split.cash + split.etfs + split.companies).toBeCloseTo(
      portfolioMetrics(state, feed).value,
      2,
    );
  });

  it("lists ETFs first, then companies", () => {
    expect(holdingsInDisplayOrder(holdingRows(state, feed)).map((row) => row.code)).toEqual([
      "ATOM",
      "VAS",
      "ACDC",
      "FMG",
    ]);
  });
});
