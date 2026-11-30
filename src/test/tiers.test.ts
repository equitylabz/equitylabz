import { describe, expect, it } from "vitest";
import { tierFor } from "@/lib/tiers";
import { makeClassCode } from "@/lib/class-code";

describe("tierFor", () => {
  it("starts at Foundation", () => expect(tierFor(0).current.name).toBe("Foundation"));
  it("reaches Analyst at 250 XP", () => expect(tierFor(250).current.name).toBe("Analyst"));
  it("shows progress toward the next tier", () => expect(tierFor(425).progress).toBeCloseTo(0.5));
  it("caps at the top tier", () => expect(tierFor(5000).next).toBeUndefined());
});

describe("makeClassCode", () => {
  it("is 6 characters without confusable 0/O/1/I", () => {
    const code = makeClassCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  });
});
