import { describe, expect, it } from "vitest";
import {
  guardrailPreview,
  isRadarDrag,
  radarRadius,
  windowObservation,
} from "@/lib/conviction-radar";
import { radarQuote } from "@/lib/demo-radar";
import { sampleWatchlistFeed } from "@/lib/watchlist-feed";

describe("Conviction Radar observations and safety preview", () => {
  const point = radarQuote("BHP", 0);
  if (!point) throw new Error("Missing BHP fixture");
  it("keeps a movement below 6px as a click and 6px or more as a drag", () => {
    expect(isRadarDrag(5.99)).toBe(false);
    expect(isRadarDrag(6)).toBe(true);
    expect(isRadarDrag(60)).toBe(true);
  });
  it("sizes bubbles by absolute percentage movement, equally for rises and falls", () => {
    expect(radarRadius(4, 4)).toBe(56);
    expect(radarRadius(-4, 4)).toBe(radarRadius(4, 4));
    expect(radarRadius(2, 4)).toBeGreaterThan(radarRadius(1, 4));
    expect(radarRadius(-2, 4)).toBeGreaterThan(radarRadius(-1, 4));
    expect(radarRadius(0, 4)).toBe(38);
    expect(radarRadius(2, 4) ** 2).toBeCloseTo((38 ** 2 + 56 ** 2) / 2);
  });
  it("keeps readable sizes for flat or invalid observations", () => {
    expect((radarRadius(0, 0) * 2 * 620) / 960).toBeGreaterThanOrEqual(48);
    expect(radarRadius(Number.NaN, 4)).toBe(38);
    expect(radarRadius(1, Number.POSITIVE_INFINITY)).toBe(38);
    expect(radarRadius(10, 4)).toBe(56);
  });
  it("recalculates sample week and year price direction and participation", () => {
    const week = windowObservation(point, "1W", false);
    const year = windowObservation(point, "1Y", false);
    expect(week?.windowVolume).toBe(true);
    expect(week?.point.change).not.toBe(point.change);
    expect(week?.point.volume).not.toBe(point.volume);
    expect(year?.point.change).not.toBe(week?.point.change);
  });
  it("calculates supplied weekly prices without claiming historical volume", () => {
    const item = sampleWatchlistFeed(0).items["BHP"];
    if (!item) throw new Error("Missing BHP item");
    const q = {
      ...item,
      history: {
        ...item.history,
        week: [
          { label: "2026-11-27", price: 50 },
          { label: "2026-12-04", price: 55 },
        ],
      },
    };
    const result = windowObservation(point, "1W", true, q);
    expect(result?.point.change).toBeCloseTo(10);
    expect(result?.point.volume).toBe(point.volume);
    expect(result?.windowVolume).toBe(false);
    expect(
      windowObservation(point, "1Y", true, {
        ...q,
        history: { ...q.history, year: q.history.week },
      }),
    ).toBeUndefined();
    expect(windowObservation(point, "1M", true)).toBeUndefined();
  });
  it("checks $1,000 company exposure against the 20% cap", () => {
    const boundary = guardrailPreview("BHP", false, { BHP: 1000, VAS: 4000 }, 5000);
    expect(boundary.companyWeight).toBe(20);
    expect(boundary.capMet).toBe(true);
    expect(guardrailPreview("BHP", false, { BHP: 1100, VAS: 4000 }, 4900).capMet).toBe(false);
  });
  it("keeps broad Core ETF allocation at a gentle 40% target and excludes satellites", () => {
    expect(guardrailPreview("VAS", true, { VAS: 3000, NDQ: 2000 }, 5000).coreWeight).toBe(40);
    expect(guardrailPreview("VAS", true, { VAS: 3000, NDQ: 2000 }, 5000).coreMet).toBe(true);
    expect(guardrailPreview("NDQ", true, { VAS: 3000, NDQ: 2000 }, 5000).coreWeight).toBe(30);
    expect(guardrailPreview("NDQ", true, { VAS: 3000, NDQ: 2000 }, 5000).capMet).toBe(true);
  });
  it("does not pretend a $1,000 hypothetical buy is affordable with $999 cash", () => {
    expect(guardrailPreview("VAS", true, {}, 999).cashMet).toBe(false);
    expect(guardrailPreview("VAS", true, {}, 1000).cashMet).toBe(true);
  });
});
