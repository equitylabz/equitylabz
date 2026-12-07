import { describe, expect, it } from "vitest";
import { parseWorkspace } from "@/components/app/DemoProvider";
import { initialDemo } from "@/lib/demo-engine";
import { initialEducation } from "@/lib/education-ecosystem";

describe("account workspace sync", () => {
  it("restores a device's portfolio, orders, watchlist and lesson progress from the saved copy", () => {
    const state = {
      ...initialDemo(),
      cash: 4200,
      holdings: { VAS: 10 },
      watchlist: ["CSL"],
      scores: { "8": 3 },
      orders: [{ id: "o1", code: "VAS", quantity: 10, side: "buy" as const, thesis: "Core.", quadrant: "Expansion", placedDay: 0, status: "filled" as const, fillPrice: 100 }],
    };
    const restored = parseWorkspace(JSON.parse(JSON.stringify({ ...state, education: initialEducation, savedAt: "2026-12-07T00:00:00Z" })));
    expect(restored?.state).toMatchObject({ cash: 4200, holdings: { VAS: 10 }, watchlist: ["CSL"], scores: { "8": 3 } });
    expect(restored?.state.orders[0]?.fillPrice).toBe(100);
  });
  it("rejects a corrupt saved copy instead of wiping the current one", () => {
    expect(parseWorkspace({ cash: -5 })).toBeNull();
  });
});
