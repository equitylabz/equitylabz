import { describe, it, expect } from "vitest";
import { initialDemo } from "@/lib/demo-engine";
import { closeDateKey, portfolioCloseSnapshot } from "@/lib/portfolio-closes";
import { holdingRows, portfolioMetrics, positionsMarketValue, type PortfolioFeed } from "@/lib/portfolio";
const feed: PortfolioFeed = { closeDate: "Wed 9 Dec 2026", index: { level: 9000, change: 0, date: "Wed 9 Dec 2026" }, quotes: { FMG: { price: 22, change: 10 } } };
describe("automatic daily portfolio valuation", () => {
 it("records a new close with no queued orders and without advancing the day", () => {
  const state = { ...initialDemo(), cash: 9800, holdings: { FMG: 10 } };
  const snapshot = portfolioCloseSnapshot(state, feed, 10000);
  expect(snapshot).toMatchObject({ equity: 10020, invested: 220, cash: 9800, day_change: 20, day_percent: 0.2, total_profit: 20 });
  expect(state.day).toBe(0);
 });
 it("records a daily loss and its percentage against previous account equity", () => {
  expect(portfolioCloseSnapshot({ ...initialDemo(), cash: 9800, holdings: { FMG: 10 } }, { ...feed, quotes: { FMG: { price: 18, change: -10 } } }, 10000))
    .toMatchObject({ equity: 9980, day_change: -20, day_percent: -0.2 });
 });
 it("does not invent a gain before the first observed account close", () => {
  expect(portfolioCloseSnapshot({ ...initialDemo(), holdings: { FMG: 10 } }, feed)?.day_change).toBe(0);
 });
 it("rejects missing and sample position prices in recorded history", () => {
  const state = { ...initialDemo(), holdings: { NST: 1 } };
  expect(portfolioCloseSnapshot(state, feed)).toBeNull();
  expect(portfolioCloseSnapshot({ ...state, holdings: { FMG: 1 } }, { ...feed, sampleCodes: ["FMG"] })).toBeNull();
 });
 it("matches per-position gains, market value and daily market movements", () => {
  const state = { ...initialDemo(), cash: 9800, holdings: { FMG: 10 }, orders: [{ id: "buy", code: "FMG", side: "buy" as const, quantity: 10, placedDay: 0, status: "filled" as const, fillPrice: 20, thesis: "Company evidence includes risk.", quadrant: "Steady Uptrend" }] };
  expect(holdingRows(state, feed)[0]).toMatchObject({ value: 220, dayPercent: 10, returnValue: 20 });
  expect(holdingRows(state, feed)[0]?.dayChange).toBeCloseTo(20);
  expect(positionsMarketValue(holdingRows(state, feed))).toMatchObject({ value: 220, cost: 200, gain: 20, gainPercent: 10 });
  expect(portfolioMetrics(state, feed).dayPercent).toBeCloseTo(0.2);
 });
 it("uses real closing labels, including commas, instead of simulated dates", () => {
  expect(closeDateKey("Tue 8 Dec 2026")).toBe("2026-12-08");
  expect(closeDateKey("Wed, 9 Dec 2026")).toBe("2026-12-09");
  expect(closeDateKey("Tue 32 Dec 2026")).toBeNull();
 });
});
