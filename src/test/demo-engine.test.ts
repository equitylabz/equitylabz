import { describe, expect, it } from "vitest";
import {
  advanceClose,
  fillDay,
  fillNow,
  fillPendingNow,
  coreValue,
  demoXp,
  initialDemo,
  missionComplete,
  orderError,
  recordScore,
  type Order,
} from "@/lib/demo-engine";
import { quadrant, quote, QUADRANTS } from "@/lib/demo-market";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { initialEducation } from "@/lib/education-ecosystem";
import { balancedScore } from "@/components/app/ClassroomViews";

const order = (overrides: Partial<Order> = {}): Order => ({
  id: "test",
  code: "VAS",
  side: "buy",
  quantity: 39,
  thesis: "A broad fund diversifies company exposure, but market risk remains.",
  quadrant: QUADRANTS[0],
  placedDay: 0,
  status: "pending",
  ...overrides,
});
describe("Classroom demo rules", () => {
  it("starts with $10,000 virtual cash", () => {
    expect(initialDemo().cash).toBe(10000);
  });
  it("does not award XP below 2/3 correct", () => {
    expect(demoXp(recordScore(initialDemo(), 1, 1))).toBe(0);
  });
  it("awards exactly 100 XP for a 2/3 pass", () => {
    expect(demoXp(recordScore(initialDemo(), 1, 2))).toBe(100);
  });
  it("does not award XP again on a passing retry", () => {
    expect(demoXp(recordScore(recordScore(initialDemo(), 1, 2), 1, 3))).toBe(100);
  });
  it("all ten deck mastery checks award 100 XP once and invalid modules award none", () => {
    let state = initialDemo();
    for (let n = 1; n <= 10; n++) state = recordScore(state, n, 2);
    expect(demoXp(state)).toBe(1000);
    expect(demoXp(recordScore(state, 3, 3))).toBe(1000);
    expect(demoXp(recordScore(initialDemo(), 11, 3))).toBe(0);
    expect(demoXp(recordScore(initialDemo(), 0, 3))).toBe(0);
  });
  it("keeps the best result when a learner retries", () => {
    expect(recordScore(recordScore(initialDemo(), 1, 3), 1, 1).scores["1"]).toBe(3);
  });
  it("requires three company watchlist entries, not ETFs", () => {
    expect(missionComplete({ ...initialDemo(), watchlist: ["BHP", "CBA", "VAS"] }, 1)).toBe(false);
    expect(missionComplete({ ...initialDemo(), watchlist: ["BHP", "CBA", "CSL"] }, 1)).toBe(true);
  });
  it("requires at least $4,000 actually held in ETFs", () => {
    expect(missionComplete({ ...initialDemo(), holdings: { VAS: 38 } }, 2)).toBe(false);
    expect(coreValue({ ...initialDemo(), holdings: { VAS: 40 } })).toBe(4096);
    expect(missionComplete({ ...initialDemo(), holdings: { VAS: 40 } }, 2)).toBe(true);
  });
  it("queues orders without filling at the current close", () => {
    const state = { ...initialDemo(), orders: [order()] };
    expect(state.cash).toBe(10000);
    expect(state.holdings).toEqual({});
    expect(state.orders[0]?.status).toBe("pending");
  });
  it("fills at the next close, not at the submission price", () => {
    const state = advanceClose({ ...initialDemo(), orders: [order()] });
    expect(state.day).toBe(1);
    expect(state.orders[0]?.fillPrice).toBe(quote("VAS", 1)?.price);
    expect(state.orders[0]?.fillPrice).not.toBe(102.4);
    expect(state.holdings["VAS"]).toBe(39);
  });
  it("blocks a company allocation above 20%", () => {
    expect(orderError(initialDemo(), order({ code: "BHP", quantity: 35 }))).toBe(
      "This order exceeds the 20% single-company cap.",
    );
    expect(orderError(initialDemo(), order({ code: "BHP", quantity: 34 }))).toBeNull();
  });
  it("rechecks the cap against the new closing price", () => {
    const state = {
      ...initialDemo(),
      day: 3,
      cash: 10000,
      orders: [order({ code: "BHP", quantity: 35 })],
    };
    expect(orderError(state, order({ code: "BHP", quantity: 35 }))).toBeNull();
    const result = advanceClose(state);
    expect(result.orders[0]?.status).toBe("rejected");
    expect(result.holdings["BHP"]).toBeUndefined();
  });
  it("does not apply a single-company cap to an eligible ETF", () => {
    expect(orderError(initialDemo(), order())).toBeNull();
  });
  it("requires a full-sentence thesis for every order", () => {
    expect(orderError(initialDemo(), order({ thesis: " " }))).toBe(
      "Write one full thesis sentence of at least 20 characters, ending in punctuation.",
    );
    expect(orderError(initialDemo(), order({ thesis: "Virtual diversification" }))).toContain(
      "full thesis sentence",
    );
  });
  it("requires a valid quadrant for every order", () => {
    expect(orderError(initialDemo(), order({ quadrant: "unknown" }))).toBe(
      "Choose the Radar quadrant you observed.",
    );
  });
  it("rejects fractional shares", () => {
    expect(orderError(initialDemo(), order({ quantity: 1.5 }))).toBe(
      "Enter a positive whole number of shares.",
    );
  });
  it("rejects instruments outside the curated universe", () => {
    expect(orderError(initialDemo(), order({ code: "UNKNOWN" }))).toBe(
      "Choose an available ASX company or ETF.",
    );
  });
  it("prevents cash overspend across pending orders", () => {
    const result = advanceClose({
      ...initialDemo(),
      orders: [order({ quantity: 80 }), order({ id: "second", quantity: 80 })],
    });
    expect(result.orders.map((o) => o.status)).toEqual(["filled", "rejected"]);
    expect(result.cash).toBeGreaterThanOrEqual(0);
  });
  it("prevents selling more than held", () => {
    expect(orderError(initialDemo(), order({ side: "sell", quantity: 1 }))).toBe(
      "You cannot sell more shares than you hold.",
    );
  });
  it("requires a filled trade to complete module 5", () => {
    const state = { ...initialDemo(), orders: [order()] };
    expect(missionComplete(state, 5)).toBe(false);
    expect(missionComplete(advanceClose(state), 5)).toBe(true);
  });
  it("does not fill cancelled orders", () => {
    expect(advanceClose({ ...initialDemo(), orders: [order({ status: "cancelled" })] }).cash).toBe(
      10000,
    );
  });
  it("describes price and volume using the four quadrants", () => {
    expect(quadrant(1, 1.6)).toBe("High-Conviction Expansion");
    expect(quadrant(1, 0.8)).toBe("Steady Uptrend");
    expect(quadrant(-1, 0.8)).toBe("Orderly Consolidation");
    expect(quadrant(-1, 1.6)).toBe("Heavy Selling Pressure");
  });
  it("weights leaderboard scores 50/30/20", () => {
    expect(balancedScore(80, 60, 100)).toBe(78);
  });
});

describe("Immediate fills at the latest close", () => {
  it("fills a new buy straight away at the supplied closing price without moving the day", () => {
    const next = fillNow(initialDemo(), order({ quantity: 10 }), 100);
    expect(next.day).toBe(0);
    expect(next.orders[0]).toMatchObject({ status: "filled", fillPrice: 100, filledDay: 0 });
    expect(next.holdings["VAS"]).toBe(10);
    expect(next.cash).toBe(9000);
  });
  it("rejects instead of filling when the 20% company cap would be broken", () => {
    const next = fillNow(initialDemo(), order({ code: "BHP", quantity: 50 }), 60);
    expect(next.orders[0]?.status).toBe("rejected");
    expect(next.cash).toBe(10000);
    expect(next.holdings["BHP"]).toBeUndefined();
  });
  it("rejects when no closing price is available", () => {
    const next = fillNow(initialDemo(), order(), undefined);
    expect(next.orders[0]).toMatchObject({ status: "rejected" });
    expect(next.cash).toBe(10000);
  });
  it("settles orders left in the old queue in order, rechecking cash after each", () => {
    const state = {
      ...initialDemo(),
      cash: 300,
      orders: [order({ id: "a", quantity: 10 }), order({ id: "b", quantity: 10 })],
    };
    const next = fillPendingNow(state, () => 20);
    expect(next.orders.map((o) => o.status)).toEqual(["filled", "rejected"]);
    expect(next.cash).toBe(100);
    expect(next.holdings["VAS"]).toBe(10);
    expect(fillPendingNow(next, () => 20)).toBe(next);
  });
  it("keeps the fill day through a saved workspace", () => {
    const saved = fillNow({ ...initialDemo(), day: 3 }, order({ placedDay: 3, quantity: 1 }), 100);
    const parsed = parseWorkspace({ ...saved, education: initialEducation() });
    expect(parsed?.state.orders[0]?.filledDay).toBe(3);
    expect(fillDay(parsed!.state.orders[0]!)).toBe(3);
    expect(fillDay(order({ placedDay: 3 }))).toBe(4);
  });
});
