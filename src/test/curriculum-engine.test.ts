import { describe, expect, it } from "vitest";
import { MODULES } from "@/lib/modules";
import { LESSON_DECKS } from "@/lib/lesson-decks";
import { initialDemo, demoXp, recordScore } from "@/lib/demo-engine";
import { earnedXpKeys } from "@/lib/xp-awards";
import {
  activityKey,
  recordActivity,
  recordThesisActivity,
  validateThesis,
  feeGrowth,
  weightedLoss,
} from "@/lib/decks/learning-activities";
import { pathwayProgress } from "@/lib/education-ecosystem";

describe("Progressive curriculum rules", () => {
  it("keeps permanent learning identities in the new 3/4/3 phase sequence", () => {
    expect(MODULES.map((m) => m.n)).toEqual([1, 2, 6, 5, 3, 7, 4, 8, 9, 10]);
    expect(MODULES.map((m) => m.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect([0, 1, 2].map((phase) => MODULES.filter((m) => m.phase === phase).length)).toEqual([
      3, 4, 3,
    ]);
  });
  it("retains existing score identities, best attempts and once-only mastery rewards", () => {
    const old = {
      ...initialDemo(),
      scores: { "6": 3, "4": 2 },
      reflections: { "6": "Earlier learning note" },
    };
    const revisited = recordScore(old, 6, 1);
    expect(revisited.scores).toEqual(old.scores);
    expect(earnedXpKeys(revisited, 0)).toEqual(["lesson:4", "lesson:6"]);
    expect(pathwayProgress(revisited).mastery).toBeCloseTo((100 * 5) / 30);
  });
  it("provides complete Phase 1 decks and caps explanatory body copy at 50 words", () => {
    for (const id of [1, 2, 6]) {
      const deck = LESSON_DECKS[id]!;
      expect(deck.full).toBe(true);
      expect(deck.slides).toHaveLength(15);
      for (const slide of deck.slides) {
        const body = [
          ...slide.points,
          ...(slide.tiles ?? []).flatMap((tile) => [tile.label, tile.value, tile.detail ?? ""]),
        ].join(" ");
        expect(body.trim().split(/\s+/).length, slide.title).toBeLessThanOrEqual(50);
      }
    }
  });
  it("awards 25 XP only once per valid Phase 1 activity, separately from mastery", () => {
    let state = initialDemo();
    for (const n of [1, 2, 6])
      for (const act of ["quick", "dilemma", "thesis"] as const)
        state = recordActivity(state, n, act);
    expect(demoXp(state)).toBe(225);
    expect(demoXp(recordActivity(state, 1, "quick"))).toBe(225);
    expect(earnedXpKeys(state, 0)).toHaveLength(9);
    expect(recordActivity(state, 11, "quick")).toBe(state);
    expect(demoXp(recordScore(state, 1, 2))).toBe(325);
  });
  it("round-trips activity completion inside existing reflection storage without losing old fields", () => {
    const old = {
      ...initialDemo(),
      reflections: { "1": "Existing note" },
      scores: { "6": 2 },
      holdings: { VAS: 12 },
      day: 4,
    };
    const restored = JSON.parse(JSON.stringify(recordActivity(old, 1, "quick")));
    expect(restored).toMatchObject(old);
    expect(restored.reflections[activityKey(1, "quick")]).toBe("earned");
    expect(earnedXpKeys(restored, 0)).toContain("activity:v2:1:quick");
    expect(
      earnedXpKeys(
        {
          ...old,
          reflections: { "activity:v2:11:quick": "earned", "activity:v2:1:quick": "incomplete" },
        },
        0,
      ),
    ).toEqual(["lesson:6"]);
  });
  it("validates asset-role fit before granting thesis credit", () => {
    const spec = LESSON_DECKS[1]!.slides[11]!.thesis!;
    expect(validateThesis(spec, ["VAS", spec.postures[0]!, spec.roles[0]!]).valid).toBe(true);
    expect(validateThesis(spec, ["BHP", spec.postures[0]!, spec.roles[0]!]).valid).toBe(false);
    expect(validateThesis(spec, ["VAS", "", spec.roles[0]!]).complete).toBe(false);
    const empty = initialDemo();
    expect(recordThesisActivity(empty, 1, spec, ["BHP", spec.postures[0]!, spec.roles[0]!])).toBe(
      empty,
    );
    const earned = recordThesisActivity(empty, 1, spec, ["VAS", spec.postures[0]!, spec.roles[0]!]);
    expect(demoXp(earned)).toBe(25);
    expect(earned.reflections["guided-thesis:v2:1"]).toContain("I am investigating VAS");
  });
  it("keeps illustrative fee and stress-test arithmetic transparent", () => {
    expect(feeGrowth(10000, 5, 0.04, 0)).toBe(10000);
    expect(feeGrowth(10000, 5, 0.04, 1)).toBeCloseTo(10495.8);
    expect(feeGrowth(10000, 5, 0.04, 20)).toBeGreaterThan(feeGrowth(10000, 5, 1.25, 20));
    expect(weightedLoss(20, 25)).toBe(5);
    expect(weightedLoss(60, 25)).toBe(15);
  });
  it("retains all-ten-module 75% course mastery, with unattempted checks counted as zero", () => {
    expect(pathwayProgress(recordScore(initialDemo(), 1, 3)).mastery).toBe(10);
    const state = {
      ...initialDemo(),
      scores: Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [String(i + 1), i < 3 ? 3 : 2]),
      ),
    };
    expect(pathwayProgress(state).mastery).toBeCloseTo((100 * 23) / 30);
  });
});

describe("Guided thesis role constraints", () => {
  it("treats focused global exposure as risk-aware diversification, never a guarantee", () => {
    const spec = LESSON_DECKS[2]!.slides[11]!.thesis!;
    expect(validateThesis(spec, ["NDQ", spec.postures[0]!, spec.roles[0]!]).valid).toBe(true);
    expect(validateThesis(spec, ["NDQ", spec.postures[0]!, spec.roles[1]!]).valid).toBe(false);
  });
  it("requires a sector contrast rather than another miner in the Materials-heavy case", () => {
    const spec = LESSON_DECKS[6]!.slides[11]!.thesis!;
    expect(validateThesis(spec, ["CSL", spec.postures[0]!, spec.roles[0]!]).valid).toBe(true);
    expect(validateThesis(spec, ["TLS", spec.postures[0]!, spec.roles[0]!]).valid).toBe(true);
    expect(validateThesis(spec, ["FMG", spec.postures[0]!, spec.roles[0]!]).valid).toBe(false);
  });
});
