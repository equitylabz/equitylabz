import { describe, expect, it } from "vitest";
import { LESSON_DECKS } from "@/lib/lesson-decks";
import { MODULES } from "@/lib/modules";
import { initialDemo, demoXp } from "@/lib/demo-engine";
import { earnedXpKeys } from "@/lib/xp-awards";
import { recordActivity, recordThesisActivity, feeGrowth } from "@/lib/decks/learning-activities";

describe("Phase 3 learning contract", () => {
  it("completes all ten modules with 15-slide decks and ≤50-word slides", () => {
    expect(MODULES.filter((m) => m.phase === 2).map((m) => m.n)).toEqual([8, 9, 10]);
    for (const m of MODULES) {
      const deck = LESSON_DECKS[m.n]!;
      expect(deck.full, m.title).toBe(true);
      expect(deck.slides).toHaveLength(15);
      expect(deck.slides[6]?.question).toBeDefined();
      expect(deck.slides[9]?.question).toBeDefined();
      expect(deck.slides[11]?.thesis).toBeDefined();
      expect(deck.mastery).toHaveLength(3);
      for (const s of deck.slides) {
        const words = [...s.points, ...(s.tiles ?? []).flatMap((t) => [t.label, t.value, t.detail ?? ""])]
          .join(" ").trim().split(/\s+/);
        expect(words.length, s.title).toBeLessThanOrEqual(50);
      }
    }
  });
  it("pays nine Phase 3 activities 25 XP each, once only", () => {
    let state = initialDemo();
    for (const id of [8, 9, 10])
      for (const act of ["quick", "dilemma", "thesis"] as const) state = recordActivity(state, id, act);
    expect(demoXp(state)).toBe(225);
    expect(earnedXpKeys(state, 0)).toContain("activity:v2:10:thesis");
    expect(recordActivity(state, 10, "quick")).toBe(state);
  });
  it.each([8, 9, 10])("rejects a guarantee-based thesis for module %i", (id) => {
    const spec = LESSON_DECKS[id]!.slides[11]!.thesis!;
    const empty = initialDemo();
    expect(recordThesisActivity(empty, id, spec, [spec.validAssets[0]!, spec.postures[0]!, spec.roles[1]!])).toBe(empty);
    expect(demoXp(recordThesisActivity(empty, id, spec, [spec.validAssets[0]!, spec.postures[0]!, spec.validRoles[0]!]))).toBe(25);
  });
  it("matches the Module 8 fee example: $10k over 47 years", () => {
    expect(Math.round(feeGrowth(10000, 7, 0.18, 47) / 1000)).toBe(221);
    expect(Math.round(feeGrowth(10000, 7, 1.45, 47) / 1000)).toBe(121);
  });
});
