import { describe, expect, it } from "vitest";
import { initialDemo, type Order } from "@/lib/demo-engine";
import { earnedXpKeys } from "@/lib/xp-awards";

const order = (id: string, thesis: string): Order => ({ id, code: "VAS", quantity: 1, side: "buy", thesis, quadrant: "Drift", placedDay: 0, status: "filled" });

describe("XP award keys", () => {
  it("pays each passed lesson (2/3 or better) once", () => {
    const s = { ...initialDemo(), scores: { "1": 2, "2": 1, "3": 3 } };
    expect(earnedXpKeys(s, 0)).toEqual(["lesson:1", "lesson:3"]);
  });
  it("counts written theses up to 10", () => {
    const orders = Array.from({ length: 12 }, (_, i) => order(String(i), "Broad fund spreads risk."));
    orders.push(order("blank", "  "));
    const keys = earnedXpKeys({ ...initialDemo(), orders }, 0);
    expect(keys.filter((k) => k.startsWith("thesis:"))).toHaveLength(10);
  });
  it("rewards a balanced portfolio (70+) once per simulated close, never before the first close", () => {
    expect(earnedXpKeys({ ...initialDemo(), day: 3 }, 70)).toContain("balanced:3");
    expect(earnedXpKeys({ ...initialDemo(), day: 3 }, 69)).not.toContain("balanced:3");
    expect(earnedXpKeys({ ...initialDemo(), day: 0 }, 90).some((k) => k.startsWith("balanced"))).toBe(false);
  });
});
