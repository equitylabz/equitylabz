import { describe, expect, it } from "vitest";
import {
  RADAR_SECTORS,
  viewSector,
  viewTop40,
  momentumGroups,
  quadrantIndex,
  viewUniverse,
  tickerRadarContext,
  viewEtfs,
} from "@/lib/radar-view-data";
import { radarQuote } from "@/lib/demo-radar";
import { ETF_CATEGORIES, WATCHLIST_ETFS } from "@/lib/watchlist-data";
describe("Radar presentation rules", () => {
  it("opens MIN in Materials and keeps only Materials stocks in its sector basket", () => {
    expect(tickerRadarContext("min", 0)).toEqual({ ticker: "MIN", sector: "Materials", radarMode: "sectors" });
    const points = viewSector("Materials", 0);
    expect(points.some(p => p.code === "MIN")).toBe(true);
    expect(points.every(p => p.sector === "Materials")).toBe(true);
  });
  it("opens ETFs in their category rather than a company sector and rejects unknown tickers", () => {
    expect(tickerRadarContext("NDQ", 0)).toEqual({ ticker: "NDQ", sector: "Technology & Innovation", radarMode: "etfs" });
    expect(tickerRadarContext("NOT-A-TICKER", 0)).toBeUndefined();
  });
  it("keeps every ETF in its own category basket for review-to-lens navigation", () => {
    for (const [category] of ETF_CATEGORIES) {
      const points = viewEtfs(category, 0);
      expect(points.length).toBeGreaterThan(0);
      expect(points.every(point => point.sector === category)).toBe(true);
      for (const item of WATCHLIST_ETFS.filter(item => item.sector === category)) {
        expect(tickerRadarContext(item.code, 0)).toEqual({ ticker: item.code, sector: category, radarMode: "etfs" });
        expect(points.some(point => point.code === item.code)).toBe(true);
      }
    }
  });
  it("offers eight sectors with twenty distinct sample companies ranked by fictional cap", () => {
    expect(RADAR_SECTORS).toHaveLength(8);
    for (const sector of RADAR_SECTORS) {
      const points = viewSector(sector, 0);
      expect(points).toHaveLength(20);
      expect(new Set(points.map((p) => p.code)).size).toBe(20);
      expect(points.every((p) => p.sector === sector)).toBe(true);
      for (const [i, p] of points.entries()) {
        const next = points[i + 1];
        if (next) expect(p.sampleCapBn).toBeGreaterThanOrEqual(next.sampleCapBn);
      }
    }
    expect(new Set(viewUniverse(0).map((p) => p.code)).size).toBe(160);
  });
  it("defaults to a forty-company cap-ranked sample rather than activity ranking", () => {
    const points = viewTop40(0);
    expect(points).toHaveLength(40);
    expect(points[0]?.code).toBe("CBA");
    expect(points[0]?.sampleCapBn).toBe(200);
    for (const [i, p] of points.entries()) {
      const next = points[i + 1];
      if (next) expect(p.sampleCapBn).toBeGreaterThanOrEqual(next.sampleCapBn);
    }
  });
  it("maps expansion, drift, consolidation and selling pressure to four position groups", () => {
    expect(quadrantIndex({ change: 1, volume: 1 })).toBe(0);
    expect(quadrantIndex({ change: 1, volume: 0.9 })).toBe(1);
    expect(quadrantIndex({ change: -1, volume: 0.9 })).toBe(2);
    expect(quadrantIndex({ change: -1, volume: 1 })).toBe(3);
  });
  it("includes every corresponding stock once and computes group count, share and average volume", () => {
    const bhp = radarQuote("BHP", 0);
    const cba = radarQuote("CBA", 0);
    if (!bhp || !cba) throw new Error("Missing sample");
    const groups = momentumGroups([bhp, cba]);
    expect(groups[0]?.stocks.map((p) => p.code)).toEqual(["BHP"]);
    expect(groups[0]?.count).toBe(1);
    expect(groups[0]?.percentage).toBe(50);
    expect(groups[0]?.averageVolume).toBe(1.6);
    expect(groups[1]?.stocks.map((p) => p.code)).toEqual(["CBA"]);
    expect(groups.reduce((n, g) => n + g.count, 0)).toBe(2);
    expect(momentumGroups([]).every((g) => g.percentage === 0 && g.averageVolume === 0)).toBe(true);
  });
});
