import { describe, expect, it } from "vitest";
import { ETF_CATEGORIES, WATCHLIST_ETFS } from "../lib/watchlist-data";
import { viewEtfs } from "../lib/radar-view-data";
import { feedRadarPoints } from "../lib/feed-radar";
import { sampleWatchlistFeed } from "../lib/watchlist-feed";
import { windowObservation } from "../lib/conviction-radar";

describe("Radar ETF categories", () => {
  it("covers all 32 existing ETFs once across the eight Watchlist categories", () => {
    expect(ETF_CATEGORIES).toHaveLength(8);
    const codes = ETF_CATEGORIES.flatMap(([category]) => {
      const points = viewEtfs(category, 0);
      expect(points).toHaveLength(4);
      expect(points.every((point) => point.sector === category)).toBe(true);
      return points.map((point) => point.code);
    });
    expect(new Set(codes).size).toBe(32);
    expect(codes.sort()).toEqual(WATCHLIST_ETFS.map((item) => item.code).sort());
    expect(viewEtfs("Financials", 0)).toEqual([]);
  });

  it("plots only supplied ETF price and volume, without filling gaps from sample data", () => {
    const feed = sampleWatchlistFeed(0);
    const supplied = feed.items["VAS"];
    if (!supplied) throw new Error("Missing VAS fixture");
    const points = feedRadarPoints({ ...feed, items: { VAS: { ...supplied, price: 123.45 } } }, 0,
      viewEtfs("Australian Equities", 0).map((point) => point.code));
    expect(points.map((point) => point.code)).toEqual(["VAS"]);
    expect(points[0]?.price).toBe(123.45);
    expect(points[0]?.sector).toBe("Australian Equities");
    expect(feedRadarPoints({ ...feed, items: {} }, 0, ["VAS", "IOZ"])).toEqual([]);
  });

  it("keeps ETF sample timeframe inspection available", () => {
    const point = viewEtfs("Infrastructure", 0).find((item) => item.code === "VBLD");
    if (!point) throw new Error("Missing ETF sample point");
    for (const window of ["1D", "1W", "1M", "1Y"] as const) {
      const result = windowObservation(point, window, false);
      expect(result?.point.code).toBe("VBLD");
      expect(Number.isFinite(result?.point.change)).toBe(true);
      expect(result?.point.volume).toBeGreaterThan(0);
    }
  });
});