import { describe, expect, it } from "vitest";
import {
  COMPANY_SECTORS,
  EMPTY_WATCHLIST_FILTERS,
  ETF_CATEGORIES,
  WATCHLIST_COMPANIES,
  WATCHLIST_ETFS,
  WATCHLIST_ITEMS,
  isCoreEtf,
  matchesWatchlist,
  watchlistAmountError,
  watchlistHistory,
} from "@/lib/watchlist-data";
import { INSTRUMENTS } from "@/lib/demo-market";
import { coreValue, initialDemo } from "@/lib/demo-engine";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";

const bhp = WATCHLIST_ITEMS.find((item) => item.code === "BHP")!;
const vas = WATCHLIST_ITEMS.find((item) => item.code === "VAS")!;
const bhpQuote = { price: bhp.price, change: bhp.change, relativeVolume: bhp.relativeVolume, volumeShares: bhp.volumeShares };

describe("Watchlist discovery universe", () => {
  it("shows exactly 64 companies and 64 ETFs, with eight groups each", () => {
    expect(WATCHLIST_COMPANIES).toHaveLength(64);
    expect(WATCHLIST_ETFS).toHaveLength(64);
    expect(INSTRUMENTS).toHaveLength(128);
    expect(COMPANY_SECTORS).toHaveLength(8);
    expect(ETF_CATEGORIES).toHaveLength(8);
    for (const [sector] of COMPANY_SECTORS) expect(WATCHLIST_COMPANIES.filter((item) => item.sector === sector)).toHaveLength(8);
    for (const [category] of ETF_CATEGORIES) expect(WATCHLIST_ETFS.filter((item) => item.sector === category)).toHaveLength(8);
    expect(WATCHLIST_ITEMS.some((item) => item.code === "ASM" || item.code === "VML")).toBe(false);
  });
  it("keeps every supplied ETF and its exact FUM label", () => {
    expect(WATCHLIST_ETFS.map((item) => item.code)).toEqual(expect.arrayContaining(["VAS", "A200", "IOZ", "STW", "VGS", "IVV", "QUAL", "VGAD", "AAA", "VBND", "SUBD", "VAF", "VAP", "RCAP", "MVA", "REIT", "IFRA", "GLIN", "MICH", "VBLD", "NDQ", "HACK", "ASIA", "ATEC", "GOLD", "QAU", "MVR", "QRE", "IXJ", "MVB", "DRUG", "QFN"]));
    expect(WATCHLIST_ITEMS.find((item) => item.code === "RCAP")?.fum).toBe("~$2.2B");
    expect(WATCHLIST_ITEMS.find((item) => item.code === "VBLD")?.fum).toBe("FUM not shown");
    expect(WATCHLIST_ITEMS.find((item) => item.code === "ATEC")?.fee).toBeNull();
  });
  it("counts every ETF equally toward the 40% ETF target, and no company", () => {
    expect(isCoreEtf("VAS")).toBe(true);
    expect(isCoreEtf("NDQ")).toBe(true);
    expect(isCoreEtf("ATOM")).toBe(true);
    expect(isCoreEtf("BHP")).toBe(false);
    expect(coreValue({ ...initialDemo(), holdings: { NDQ: 100 } })).toBeGreaterThan(0);
    expect(coreValue({ ...initialDemo(), holdings: { BHP: 100 } })).toBe(0);
  });
});

describe("Watchlist search, filters and charts", () => {
  it("searches keywords including gold, banks, supermarkets and rare earths", () => {
    for (const [keyword, code] of [["gold", "NST"], ["bank", "CBA"], ["supermarket", "WOW"], ["rare earths", "LYC"]] as const) {
      expect(matchesWatchlist(WATCHLIST_ITEMS.find((item) => item.code === code)!, bhpQuote, keyword, EMPTY_WATCHLIST_FILTERS, [])).toBe(true);
    }
    expect(matchesWatchlist(bhp, bhpQuote, "not-a-company", EMPTY_WATCHLIST_FILTERS, [])).toBe(false);
  });
  it("combines search, saved, ETF, dividend, mover and volume filters", () => {
    expect(matchesWatchlist(vas, bhpQuote, "Vanguard", { ...EMPTY_WATCHLIST_FILTERS, etfsOnly: true, saved: true }, ["VAS"])).toBe(true);
    expect(matchesWatchlist(bhp, bhpQuote, "BHP", { ...EMPTY_WATCHLIST_FILTERS, etfsOnly: true }, ["BHP"])).toBe(false);
    expect(matchesWatchlist(bhp, bhpQuote, "", { ...EMPTY_WATCHLIST_FILTERS, movers: true, volume: true, dividends: true }, [])).toBe(true);
    expect(matchesWatchlist(bhp, { ...bhpQuote, change: 0.2, relativeVolume: 0.8 }, "", { ...EMPTY_WATCHLIST_FILTERS, movers: true, volume: true }, [])).toBe(false);
  });
  it("switches among 7-point, 30-point and 52-point paths ending at the current price", () => {
    expect(watchlistHistory(bhp, "week")).toHaveLength(7);
    expect(watchlistHistory(bhp, "month")).toHaveLength(30);
    expect(watchlistHistory(bhp, "year")).toHaveLength(52);
    expect(watchlistHistory(bhp, "year", 60).at(-1)?.price).toBe(60);
  });
});

describe("Watchlist practice-order and feed rules", () => {
  it("blocks company amounts over $2,000 and cash overspend with plain explanations", () => {
    expect(watchlistAmountError(bhp, 2000, 10000)).toBeNull();
    expect(watchlistAmountError(bhp, 2001, 10000)).toContain("$2,000 single-company cap");
    expect(watchlistAmountError(vas, 2001, 10000)).toBeNull();
    expect(watchlistAmountError(vas, 10001, 10000)).toContain("available virtual cash");
  });
  it("uses the agreed last-close fallback and dated sample learning scenarios", () => {
    const feed = sampleWatchlistFeed(0);
    expect(feed.index).toEqual({ level: 9121.6, change: 0.61, date: "Thu 3 Dec 2026" });
    expect(feed.items["BHP"]?.news?.date).toBe("Thu 3 Dec 2026");
    expect(feed.items["BHP"]?.news?.headline).toContain("Classroom scenario");
    expect(feed.items["VAS"]?.history.month).toHaveLength(30);
  });
});

describe("Watchlist news-independent market data", () => {
  it("accepts real quote data without news and preserves the supplied price", () => {
    const sample = sampleWatchlistFeed(0);
    const bhp = sample.items["BHP"];
    if (!bhp) throw new Error("Missing BHP fixture");
    const { news: _news, ...quote } = bhp;
    const feed: unknown = { ...sample, closeDate: "Fri 4 Dec 2026", items: { BHP: { ...quote, price: 44.5 } } };
    expect(isWatchlistFeed(feed)).toBe(true);
    if (!isWatchlistFeed(feed)) throw new Error("Expected valid quote-only feed");
    expect(feed.items["BHP"]?.price).toBe(44.5);
    expect(feed.items["BHP"]?.news).toBeUndefined();
  });
  it("accepts explicit null news when no verified headline is available", () => {
    const sample = sampleWatchlistFeed(0);
    expect(isWatchlistFeed({ ...sample, items: { BHP: { ...sample.items["BHP"], news: null } } })).toBe(true);
  });
  it("still rejects invalid prices and malformed supplied news", () => {
    const sample = sampleWatchlistFeed(0);
    expect(isWatchlistFeed({ ...sample, items: { BHP: { ...sample.items["BHP"], price: "44.5", news: null } } })).toBe(false);
    expect(isWatchlistFeed({ ...sample, items: { BHP: { ...sample.items["BHP"], news: { headline: "Undated" } } } })).toBe(false);
  });
});
