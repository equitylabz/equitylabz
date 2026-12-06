import { describe, expect, it } from "vitest";
import { feedMoverQuotes, isIndexFeed, isPulseFeed, isSectorFeed, sampleIndex, samplePulse, sampleSectors } from "@/lib/market-feed";
import { completePortfolioFeed, portfolioQuoteSource, samplePortfolioFeed } from "@/lib/portfolio";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { feedRadarPoints, aggregateFeedRadar } from "@/lib/feed-radar";
import { safeMarketUrl } from "@/lib/market-evidence";

describe("Shared end-of-day bridges", () => {
  it("keeps connected NST prices identical on ticker and Radar paths", () => {
    const feed = sampleWatchlistFeed(0);
    const nst = feed.items["NST"];
    if (!nst) throw new Error("Missing NST fixture");
    const live = { ...feed, items: { NST: { ...nst, price: 25.82, change: 1.61, relativeVolume: 1.04, volumeShares: 6534197 } } };
    expect(feedMoverQuotes(["NST"], 0, { NST: { price: 25.82, change: 1.61 } }, "live")[0]).toMatchObject({ price: 25.82, change: 1.61, source: "live" });
    expect(feedRadarPoints(live, 0, ["NST"])[0]).toMatchObject({ price: 25.82, change: 1.61, volume: 1.04, shares: 6534197 });
  });
  it("never substitutes sample points into a connected Radar basket", () => {
    const feed = sampleWatchlistFeed(0);
    const nst = feed.items["NST"];
    if (!nst) throw new Error("Missing NST fixture");
    expect(feedRadarPoints({ ...feed, items: { NST: nst } }, 0, ["NST", "BHP"]).map(p => p.code)).toEqual(["NST"]);
  });
  it("labels uncovered portfolio and ticker quotes sample", () => {
    const sample = samplePortfolioFeed(0);
    const feed = completePortfolioFeed({ ...sample, quotes: { NST: { price: 25.82, change: 1.61 } } }, 0);
    expect(portfolioQuoteSource(feed, "NST", "live")).toBe("live");
    expect(portfolioQuoteSource(feed, "VBLD", "live")).toBe("sample");
    expect(feedMoverQuotes(["NST", "VBLD"], 0, { NST: { price: 25.82, change: 1.61 } }, "live").find(p => p.code === "VBLD")?.source).toBe("sample");
  });
  it("aggregates exact supplied volume baselines, not fictional observations", () => {
    const feed = sampleWatchlistFeed(0);
    const nst = feed.items["NST"];
    if (!nst) throw new Error("Missing NST fixture");
    const points = feedRadarPoints({ ...feed, items: { NST: { ...nst, volumeShares: 200, averageVolumeShares: 100, relativeVolume: 2 } } }, 0, ["NST"]);
    expect(aggregateFeedRadar(points, "MARKET", "Basket", 0)).toMatchObject({ shares: 200, averageShares: 100, volume: 2 });
  });
  it("accepts optional financials and attributable announcements without requiring news", () => {
    const feed = sampleWatchlistFeed(0);
    const nst = feed.items["NST"];
    if (!nst) throw new Error("Missing NST fixture");
    expect(isWatchlistFeed({ ...feed, items: { NST: { ...nst, news: null, financials: { asOf: "Fri 4 Dec 2026", source: "Yahoo Finance", trailingPE: null, fiftyTwoWeekLow: 18.1 }, announcements: [{ date: "2026-12-04", headline: "Test disclosure", source: "Issuer", url: "https://example.com/disclosure" }] } } })).toBe(true);
  });
  it("rejects unsafe disclosure links and malformed financial figures", () => {
    expect(safeMarketUrl("javascript:alert(1)")).toBeUndefined();
    const feed = sampleWatchlistFeed(0);
    expect(isWatchlistFeed({ ...feed, items: { NST: { ...feed.items["NST"], financials: { asOf: "2026-12-04", source: "Yahoo", marketCap: "unknown" } } } })).toBe(false);
  });
  it("rejects incomplete index, sector and pulse payloads that would render broken panels", () => {
    expect(isIndexFeed({ ...sampleIndex(0), streak: undefined })).toBe(false);
    expect(isSectorFeed({ ...sampleSectors(0), rising: 12, total: 11 })).toBe(false);
    expect(isPulseFeed({ ...samplePulse(0), questions: ["Only one"] })).toBe(false);
    expect(isIndexFeed(sampleIndex(0))).toBe(true);
    expect(isSectorFeed(sampleSectors(0))).toBe(true);
    expect(isPulseFeed(samplePulse(0))).toBe(true);
  });
});