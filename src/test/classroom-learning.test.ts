import { describe, expect, it } from "vitest";
import { diversificationHealth, remainingBuyLots, superScenario } from "@/lib/classroom-learning";
import { demoXp, initialDemo, missionComplete, recordScore, type Order } from "@/lib/demo-engine";
import { LESSONS } from "@/lib/demo-lessons";

describe("Compatible classroom upgrades", () => {
  it("awards 100 XP for passing module 8 at 2/3 only once", () => {
    const passed = recordScore(initialDemo(), 8, 2);
    expect(demoXp(passed)).toBe(100);
    expect(demoXp(recordScore(passed, 8, 3))).toBe(100);
    expect(demoXp(recordScore(initialDemo(), 8, 1))).toBe(0);
  });
  it("awards 100 XP for passing module 10 and completes its final mastery mission", () => {
    expect(missionComplete(recordScore(initialDemo(), 10, 1), 10)).toBe(false);
    const passed = recordScore(initialDemo(), 10, 2);
    expect(demoXp(passed)).toBe(100);
    expect(missionComplete(passed, 10)).toBe(true);
    expect(demoXp(recordScore(passed, 10, 3))).toBe(100);
  });
  it("keeps all five interactive lessons at three questions with valid answer indexes", () => {
    for (const n of [1, 2, 5, 8, 10]) {
      const lesson = LESSONS[n];
      if (!lesson) throw new Error(`Missing lesson ${n}`);
      expect(lesson.questions).toHaveLength(3);
      for (const q of lesson.questions) expect(q.options[q.answer]).toBeDefined();
    }
  });
  it("runs 40 years at 12% contributions: $60,000 salary gives $7,200 per year", () => {
    const scenario = superScenario(60000, 0, 0);
    expect(scenario).toHaveLength(40);
    expect(scenario[0]?.balance).toBe(7200);
    expect(scenario[39]?.balance).toBe(288000);
    expect(scenario[39]?.contributions).toBe(288000);
  });
  it("applies return and percentage fees to opening balance before each year-end contribution", () => {
    expect(superScenario(60000, 5, 0)[1]?.balance).toBe(14760);
    expect(superScenario(60000, 5, 1)[1]?.balance).toBe(14684.4);
  });
  it("does not complete module 8 until a scenario has been run", () => {
    expect(missionComplete(initialDemo(), 8)).toBe(false);
    expect(
      missionComplete({ ...initialDemo(), reflections: { "super-scenario": "saved" } }, 8),
    ).toBe(true);
  });
  it("scores cash-only zero and rewards the 40% ETF core target", () => {
    expect(diversificationHealth(initialDemo())).toBe(0);
    expect(diversificationHealth({ ...initialDemo(), cash: 6084, holdings: { VAS: 39 } })).toBe(82);
  });
  it("withholds all 30 spread-and-balance points when a company exceeds the 20% cap", () => {
    expect(diversificationHealth({ ...initialDemo(), cash: 0, holdings: { BHP: 100 } })).toBe(30);
    expect(
      diversificationHealth({
        ...initialDemo(),
        cash: 0,
        holdings: { VAS: 40, BHP: 20, CBA: 10, CSL: 5, WDS: 50 },
      }),
    ).toBe(99);
  });
  it("removes sold shares from the oldest filled buys for unrealised journal P&L", () => {
    const base: Order = {
      id: "first",
      code: "BHP",
      side: "buy",
      quantity: 10,
      fillPrice: 40,
      thesis: "Evidence",
      quadrant: "High-Conviction Expansion",
      placedDay: 0,
      status: "filled",
    };
    const lots = remainingBuyLots({
      ...initialDemo(),
      orders: [
        base,
        { ...base, id: "second", quantity: 5 },
        { ...base, id: "sale", side: "sell", quantity: 12 },
        { ...base, id: "pending", status: "pending" },
      ],
    });
    expect(lots["first"]).toBe(0);
    expect(lots["second"]).toBe(3);
    expect(lots["pending"]).toBeUndefined();
  });
});
