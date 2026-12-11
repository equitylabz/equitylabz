import { describe, expect, it } from "vitest";
import { initialDemo } from "@/lib/demo-engine";
import {
  HEALTH_XP,
  healthAwardKey,
  portfolioHealthEvents,
  validHealthReflection,
} from "@/lib/portfolio-health";
import type { PortfolioFeed } from "@/lib/portfolio";
import type { WatchlistFeed } from "@/lib/watchlist-feed";
const feed: PortfolioFeed = {
  closeDate: "2026-12-09",
  index: { level: 1, change: 0, date: "2026-12-09" },
  quotes: {
    NST: { price: 9.1, change: -9 },
    BHP: { price: 21, change: 5 },
    VAS: { price: 10, change: 0 },
  },
};
const news: WatchlistFeed = { closeDate: "2026-12-09", index: feed.index, items: {} };
const state = { ...initialDemo(), holdings: { NST: 10, BHP: 10, VAS: 5 } };
const valid = {
  observation: "I noticed the closing price declined significantly.",
  evidence: "The quote shows a fall, but its cause is still uncertain.",
  thesis: "My original reasoning remains under review pending evidence.",
  response: "unchanged",
  review_trigger: "I will reconsider after a dated company release is available.",
};
describe("Portfolio Health Check", () => {
  it("uses the owner's illustrative 9% fall without inferring a cause", () => {
    const [event] = portfolioHealthEvents(state, feed, "live", news, "live");
    expect(event?.code).toBe("NST");
    expect(event?.change).toBe(-9);
    expect(event?.impact).toBeCloseTo(-9);
    expect(event?.headline).toBeUndefined();
  });
  it("reviews significant rises as well as losses", () =>
    expect(portfolioHealthEvents(state, feed, "live", news, "live").map((e) => e.code)).toContain(
      "BHP",
    ));
  it("never makes an uncovered sample holding a connected alert", () => {
    const events = portfolioHealthEvents(
      state,
      { ...feed, sampleCodes: ["NST"] },
      "live",
      news,
      "live",
    );
    expect(events.some((e) => e.code === "NST")).toBe(false);
  });
  it("does not invent alerts on quiet days or for new learners", () => {
    expect(
      portfolioHealthEvents({ ...state, holdings: { VAS: 5 } }, feed, "live", news, "live")[0]
        ?.kind,
    ).toBe("review");
    expect(portfolioHealthEvents(initialDemo(), feed, "live", news, "live")[0]?.title).toBe(
      "Investigate your first practice investment",
    );
  });
  it("admits only dated, attributed HTTPS stories from the matching feed close", () => {
    const item = {
      name: "NST",
      price: 9.1,
      change: -9,
      relativeVolume: 1,
      volumeShares: 1,
      history: { week: [], month: [], year: [] },
      news: {
        date: "2026-12-09",
        headline: "Interest rates and sector outlook",
        why: "Review uncertainty",
        source: "Yahoo Finance",
        url: "https://finance.yahoo.com/news/example",
      },
    };
    const withNews = { ...news, items: { NST: item } };
    expect(
      portfolioHealthEvents(state, feed, "live", withNews, "live").some((e) => e.kind === "news"),
    ).toBe(true);
    expect(
      portfolioHealthEvents(
        state,
        feed,
        "live",
        { ...withNews, closeDate: "2026-12-08" },
        "live",
      ).some((e) => e.kind === "news"),
    ).toBe(false);
    expect(
      portfolioHealthEvents(state, feed, "live", withNews, "sample").some((e) => e.kind === "news"),
    ).toBe(false);
    expect(
      portfolioHealthEvents(
        state,
        feed,
        "live",
        {
          ...news,
          items: { NST: { ...item, news: { ...item.news, url: "javascript:alert(1)" } } },
        },
        "live",
      ).some((e) => e.kind === "news"),
    ).toBe(false);
  });
  it('excludes announcement-derived alerts while company disclosures are paused',()=>{
    const item={price:9.1,change:-9,relativeVolume:1,volumeShares:1,history:{week:[],month:[],year:[]},announcements:[{date:'2026-12-09',headline:'Company release',source:'Company newsroom',url:'https://example.org/release'}]};
    expect(portfolioHealthEvents(state,feed,'live',{...news,items:{NST:item}},'live').some(e=>e.kind === 'news')).toBe(false);
  });
  it("awards 25 XP with the same identity for all events in one market close", () => {
    expect(HEALTH_XP).toBe(25);
    const keys = portfolioHealthEvents(state, feed, "live", news, "live").map((event) =>
      healthAwardKey(event.closeDate),
    );
    expect(new Set(keys).size).toBe(1);
    expect(healthAwardKey("2026-12-09")).not.toBe(healthAwardKey("2026-12-08"));
  });
  it("accepts a reasoned unchanged response as equally valid", () => {
    expect(validHealthReflection(valid)).toBe(true);
    expect(validHealthReflection({ ...valid, response: "consider-order" })).toBe(true);
    expect(validHealthReflection({ ...valid, response: "trade-now" })).toBe(false);
  });
  it("requires 20 to 1500 trimmed characters in every answer", () => {
    for (const key of ["observation", "evidence", "thesis", "review_trigger"] as const) {
      expect(validHealthReflection({ ...valid, [key]: "x".repeat(19) })).toBe(false);
      expect(validHealthReflection({ ...valid, [key]: "x".repeat(20) })).toBe(true);
      expect(validHealthReflection({ ...valid, [key]: "x".repeat(1501) })).toBe(false);
    }
  });
  it("does not mutate portfolio state when inspecting events", () => {
    const before = JSON.stringify(state);
    portfolioHealthEvents(state, feed, "live", news, "live");
    expect(JSON.stringify(state)).toBe(before);
  });
});
