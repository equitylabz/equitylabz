import { describe, expect, it } from "vitest";
import {
  advanceCloseWithPrices,
  initialDemo,
  totalValueWithPrices,
  type DemoState,
  type Order,
} from "@/lib/demo-engine";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { initialEducation } from "@/lib/education-ecosystem";

const CLOSE = "Tue 8 Dec 2026";

const order = (over: Partial<Order> = {}): Order => ({
  id: "o1",
  code: "FMG",
  quantity: 10,
  side: "buy",
  thesis: "I want to own iron ore exposure while demand stays steady.",
  quadrant: "Steady Uptrend",
  placedDay: 0,
  status: "pending",
  ...over,
});

const state = (over: Partial<DemoState> = {}): DemoState => ({ ...initialDemo(), ...over });

describe("nightly auto-close", () => {
  it("fills a queued buy at the closing price the feed supplied", () => {
    const next = advanceCloseWithPrices(state({ orders: [order()] }), { FMG: 20 }, CLOSE);
    expect(next.day).toBe(1);
    expect(next.cash).toBe(9800);
    expect(next.holdings["FMG"]).toBe(10);
    expect(next.orders[0]).toMatchObject({ status: "filled", fillPrice: 20 });
    expect(next.lastCloseDate).toBe(CLOSE);
  });

  it("does nothing when the same session is applied again", () => {
    const once = advanceCloseWithPrices(state({ orders: [order()] }), { FMG: 20 }, CLOSE);
    const twice = advanceCloseWithPrices(once, { FMG: 20 }, CLOSE);
    expect(twice).toBe(once);
    expect(twice.cash).toBe(9800);
    expect(twice.holdings["FMG"]).toBe(10);
  });

  it("rejects a buy the student can no longer afford at the closing price", () => {
    const next = advanceCloseWithPrices(
      state({ orders: [order({ quantity: 1000 })] }),
      { FMG: 20 },
      CLOSE,
    );
    expect(next.orders[0]).toMatchObject({
      status: "rejected",
      reason: "There is not enough virtual cash.",
    });
    expect(next.cash).toBe(10000);
    expect(next.holdings["FMG"]).toBeUndefined();
  });

  it("rejects a buy above the 20% single-company cap", () => {
    const next = advanceCloseWithPrices(
      state({ orders: [order({ quantity: 101 })] }),
      { FMG: 20 },
      CLOSE,
    );
    expect(next.orders[0]).toMatchObject({
      status: "rejected",
      reason: "This order exceeds the 20% single-company cap.",
    });
    expect(next.cash).toBe(10000);
  });

  it("rejects an instrument the feed has no closing price for", () => {
    const next = advanceCloseWithPrices(state({ orders: [order()] }), { BHP: 60 }, CLOSE);
    expect(next.orders[0]).toMatchObject({
      status: "rejected",
      reason: "No closing price was available for this instrument.",
    });
    expect(next.cash).toBe(10000);
  });

  it("pays a queued sell out of held shares", () => {
    const next = advanceCloseWithPrices(
      state({ holdings: { FMG: 10 }, orders: [order({ side: "sell" })] }),
      { FMG: 20 },
      CLOSE,
    );
    expect(next.cash).toBe(10200);
    expect(next.holdings["FMG"]).toBe(0);
    expect(next.orders[0]).toMatchObject({ status: "filled", fillPrice: 20 });
  });

  it("leaves earlier decisions untouched and uncharged", () => {
    const done = order({ id: "o0", status: "filled", fillPrice: 19, quantity: 5 });
    const next = advanceCloseWithPrices(state({ orders: [done, order()] }), { FMG: 20 }, CLOSE);
    expect(next.orders[0]).toMatchObject({ id: "o0", status: "filled", fillPrice: 19 });
    expect(next.cash).toBe(9800);
    expect(next.holdings["FMG"]).toBe(10);
  });

  it("rechecks a second queued buy after the first spends available cash", () => {
    const next = advanceCloseWithPrices(state({ cash: 300, orders: [order({ code: "VAS" }), order({ id: "o2", code: "VAS" })] }), { VAS: 20 }, CLOSE);
    expect(next.orders[0]?.status).toBe("filled");
    expect(next.orders[1]).toMatchObject({ status: "rejected", reason: "There is not enough virtual cash." });
    expect(next.cash).toBe(100);
  });

  it("keeps the result readable by the app's own saved-workspace reader", () => {
    const next = advanceCloseWithPrices(state({ orders: [order()] }), { FMG: 20 }, CLOSE);
    const restored = parseWorkspace({ ...next, education: initialEducation() });
    expect(restored?.state.lastCloseDate).toBe(CLOSE);
    expect(restored?.state.cash).toBe(9800);
    expect(restored?.state.orders[0]).toMatchObject({ status: "filled", fillPrice: 20 });
  });

  it("values holdings at the fed closing price and falls back when one is missing", () => {
    const held = state({ cash: 1000, holdings: { FMG: 10, NST: 2 } });
    // Fed closing prices are used where the feed supplied one.
    expect(totalValueWithPrices(held, { FMG: 20, NST: 40 })).toBe(1280);
    // NST has no fed price, so the sample quote (30) is used.
    expect(totalValueWithPrices(held, { FMG: 20 })).toBe(1260);
  });
});
