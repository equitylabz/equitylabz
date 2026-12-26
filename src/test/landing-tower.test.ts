import { describe, expect, it } from "vitest";
import { LANDING_FLOORS, bankerVerdict, compoundWeekly, insideGuardrail, penthouseEarned } from "@/lib/landing-tower";

describe("landing tower sample rules", () => {
  it("uses the brief's floor XP values", () => {
    expect(LANDING_FLOORS.map((f) => f.xp)).toEqual([0, 0, 150, 350, 650, 1000, 1400, 1850]);
  });
  it("illustrates $20 a week at 5% for 10 years as $13,485", () => {
    expect(compoundWeekly(10)).toBe(13485);
  });
  it("blocks a single holding above 20%", () => {
    expect(insideGuardrail(20)).toBe(true);
    expect(insideGuardrail(25)).toBe(false);
  });
  it("needs an evidence thesis inside the guardrail for the Banker stamp", () => {
    expect(bankerVerdict(null, 10)).toBe("pending");
    expect(bankerVerdict(0, 25)).toBe("pending");
    expect(bankerVerdict(2, 10)).toBe("hype");
    expect(bankerVerdict(1, 20)).toBe("pass");
  });
  it("awards the penthouse stamp from four stamps", () => {
    expect(penthouseEarned(3)).toBe(false);
    expect(penthouseEarned(4)).toBe(true);
  });
});
