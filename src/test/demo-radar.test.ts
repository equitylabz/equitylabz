import { describe, expect, it } from "vitest";
import {
  captureRadar,
  companyPoints,
  comparisonPoints,
  marketPoint,
  pointHistory,
  radarQuote,
  reviewReady,
  sectorPoints,
  topActive,
} from "@/lib/demo-radar";
import { quote, sessionLabel } from "@/lib/demo-market";
import { advanceClose, initialDemo, type Order } from "@/lib/demo-engine";

describe("Radar classroom analysis", () => {
  it("ranks 40 distinct companies by traded value, not ETFs or share count", () => {
    const points = topActive(0);
    expect(points).toHaveLength(40);
    expect(new Set(points.map((p) => p.code)).size).toBe(40);
    expect(points.some((p) => p.code === "VAS")).toBe(false);
    for (const [i, p] of points.entries()) {
      expect(p.tradedValue).toBe(p.shares * p.price);
      const next = points[i + 1];
      if (next) expect(p.tradedValue).toBeGreaterThanOrEqual(next.tradedValue);
    }
  });
  it("reports sample relative volume against the prior 20-close average", () => {
    const p = radarQuote("BHP", 0);
    expect(p?.volume).toBe(1.6);
    expect(p?.averageShares).toBeGreaterThan(0);
    if (!p) throw new Error("Missing BHP");
    expect(p.shares / p.averageShares).toBeCloseTo(1.6, 2);
    for (const day of [0, 5]) {
      const current = radarQuote("BHP", day);
      const prior = Array.from(
        { length: 20 },
        (_, offset) => radarQuote("BHP", day - offset - 1)?.shares ?? 0,
      );
      expect(current?.averageShares).toBe(prior.reduce((a, b) => a + b, 0) / 20);
    }
  });
  it("provides ten trailing closes ending at the selected session, never in the future", () => {
    const p = radarQuote("BHP", 0);
    if (!p) throw new Error("Missing BHP");
    const history = pointHistory(p, 10);
    expect(history.map((h) => h.day)).toEqual([-9, -8, -7, -6, -5, -4, -3, -2, -1, 0]);
    const previous = quote("BHP", -1);
    if (!previous) throw new Error("Missing previous close");
    expect((43.2 / previous.price - 1) * 100).toBeCloseTo(1.45, 1);
    expect(sessionLabel(-1)).toBe("Thu, 26 Nov 2026");
    expect(sessionLabel(1)).toBe("Mon, 30 Nov 2026");
  });
  it("aggregates all 11 sectors and compares a company with its own sector and basket", () => {
    expect(sectorPoints(0)).toHaveLength(11);
    const comparison = comparisonPoints("BHP", 0);
    expect(comparison.map((p) => p.code)).toEqual(["BHP", "Materials", "MARKET"]);
    const financials = sectorPoints(0).find((p) => p.code === "Financials");
    const members = companyPoints(0).filter((p) => p.sector === "Financials");
    expect(financials?.change).toBe(members.reduce((s, p) => s + p.change, 0) / members.length);
    expect(financials?.volume).toBe(
      members.reduce((s, p) => s + p.shares, 0) / members.reduce((s, p) => s + p.averageShares, 0),
    );
    expect(marketPoint(0).change).toBe(companyPoints(0).reduce((s, p) => s + p.change, 0) / 40);
  });
  it("preserves the decision snapshot when orders fill at the next close", () => {
    const radar = captureRadar("BHP", 0, ["Sector and market compared"]);
    if (!radar) throw new Error("Missing snapshot");
    const order: Order = {
      id: "radar-order",
      code: "BHP",
      quantity: 1,
      side: "buy",
      thesis: "I will examine sector evidence.",
      quadrant: "High-Conviction Expansion",
      placedDay: 0,
      status: "pending",
      radar,
    };
    const result = advanceClose({ ...initialDemo(), orders: [order] });
    expect(result.orders[0]?.radar).toEqual(radar);
    expect(result.orders[0]?.radar?.price).toBe(43.2);
    expect(result.orders[0]?.fillPrice).toBe(quote("BHP", 1)?.price);
    expect(reviewReady(order, 4)).toBe(false);
    const filled = result.orders[0];
    if (!filled) throw new Error("Missing fill");
    expect(reviewReady(filled, 3)).toBe(false);
    expect(reviewReady(filled, 4)).toBe(true);
  });
});
