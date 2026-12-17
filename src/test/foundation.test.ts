import { describe, expect, it } from "vitest";
import { advanceClose, initialDemo, totalValue, type Order } from "@/lib/demo-engine";
import {
  allocation,
  appendThesis,
  capStatus,
  equityHistory,
  aestDate,
  recordPulse,
  pulseStreak,
  thesisPhrase,
} from "@/lib/foundation";
import { LESSON_DECKS, slideAct } from "@/lib/lesson-decks";
const order: Order = {
  id: "one",
  code: "VAS",
  quantity: 40,
  side: "buy",
  thesis: "Virtual diversification spreads risk, but market uncertainty remains.",
  quadrant: "High-Conviction Expansion",
  placedDay: 0,
  status: "pending",
};
describe("Foundation simulation calculations", () => {
  it("starts both curves at exactly $10,000 without applying pending orders", () => {
    const history = equityHistory({ ...initialDemo(), orders: [order] });
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      equity: 10000,
      benchmark: 10000,
      portfolioReturn: 0,
      benchmarkReturn: 0,
    });
  });
  it("reconstructs equity from next-close buys and sells, not current holdings applied backwards", () => {
    const bought = advanceClose({ ...initialDemo(), orders: [order] });
    const sold = advanceClose({
      ...bought,
      orders: [...bought.orders, { ...order, id: "two", placedDay: 1, side: "sell", quantity: 9 }],
    });
    const history = equityHistory(sold);
    expect(history[0]?.equity).toBe(10000);
    expect(history[1]?.equity).toBeCloseTo(totalValue(bought), 2);
    expect(history[2]?.equity).toBeCloseTo(totalValue(sold), 2);
  });
  it("ignores rejected and cancelled orders in historic equity", () => {
    expect(
      equityHistory({
        ...initialDemo(),
        day: 2,
        orders: [
          { ...order, status: "rejected" },
          { ...order, id: "cancel", status: "cancelled" },
        ],
      }).at(-1)?.equity,
    ).toBe(10000);
  });
  it("reports an ETF core, company and cash allocation totalling 100%", () => {
    const slices = allocation(advanceClose({ ...initialDemo(), orders: [order] }));
    expect(slices.reduce((sum, s) => sum + s.percent, 0)).toBeCloseTo(100);
    expect(slices[0]?.percent).toBeGreaterThan(40);
    expect(slices[1]?.percent).toBe(0);
  });
  it("shows a focused ETF as its own group, never as a company", () => {
    const slices = allocation({ ...initialDemo(), cash: 5000, holdings: { ATOM: 10, BHP: 5 } });
    const focused = slices.find((s) => s.name === "Focused ETFs");
    const companies = slices.find((s) => s.name === "Companies");
    expect(focused?.value).toBeGreaterThan(0);
    expect(companies?.value).toBeGreaterThan(0);
    expect(slices.reduce((sum, s) => sum + s.percent, 0)).toBeCloseTo(100);
  });
  it("uses a 20% company cap and exempts ETFs in the 128-item universe", () => {
    expect(capStatus(initialDemo(), "BHP", 34, "buy").warning).toBe(false);
    expect(capStatus(initialDemo(), "BHP", 35, "buy").warning).toBe(true);
    for (const code of ["VAS", "A200", "IOZ", "IVV", "NDQ", "VGS", "STW"])
      expect(capStatus(initialDemo(), code, 100, "buy").exempt).toBe(true);
    expect(capStatus(initialDemo(), "BHP", 1.2, "buy").valid).toBe(false);
  });
  it("counts unique AEST read dates, not clicks or simulation closes", () => {
    const days = recordPulse(recordPulse(["2026-12-01"], "2026-12-02"), "2026-12-02");
    expect(days).toHaveLength(2);
    expect(pulseStreak(days, "2026-12-02")).toBe(2);
    expect(pulseStreak(days, "2026-12-03")).toBe(2);
    expect(pulseStreak(days, "2026-12-04")).toBe(0);
    expect(aestDate(new Date("2026-12-01T15:00:00Z"))).toBe("2026-12-02");
  });
  it("appends actual sample evidence without duplicating a starter or exceeding 500 characters", () => {
    const phrase = thesisPhrase("BHP", 0, "volume");
    expect(phrase).toContain("1.60");
    expect(appendThesis(phrase, phrase)).toBe(phrase);
    expect(appendThesis("x".repeat(490), phrase)).toHaveLength(500);
  });
});
describe("15-slide teaching decks", () => {
  it("provides all ten 15-slide five-act decks with checks at 7 and 10, reflection at 12, mastery at 14, mission at 15", () => {
    for (let n = 1; n <= 10; n++) {
      const deck = LESSON_DECKS[n];
      if (!deck) throw new Error("Missing deck");
      expect(deck.slides).toHaveLength(15);
      expect(deck.slides[6]?.question).toBeDefined();
      expect(deck.slides[9]?.question).toBeDefined();
      expect(deck.slides[11]?.kind).toBe("reflect");
      expect(deck.slides[13]?.kind).toBe("mastery");
      expect(deck.slides[14]?.kind).toBe("mission");
      expect(deck.mastery).toHaveLength(3);
      for (const q of deck.mastery) expect(q.options[q.answer]).toBeDefined();
      expect(deck.full).toBe(true);
    }
    expect(Array.from({ length: 15 }, (_, i) => slideAct(i))).toEqual([
      0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4,
    ]);
  });
});
