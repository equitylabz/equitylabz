import { describe, expect, it } from "vitest";
import { dollarChange } from "@/lib/watchlist-table";

describe("dollarChange", () => {
  it("derives the dollar move from price and percent change", () => {
    expect(dollarChange(110, 10)).toBeCloseTo(10);
    expect(dollarChange(90, -10)).toBeCloseTo(-10);
    expect(dollarChange(50, 0)).toBe(0);
  });
});
