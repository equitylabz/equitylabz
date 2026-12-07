import { describe, expect, it } from "vitest";
import { LESSON_DECKS } from "@/lib/lesson-decks";
import { MODULES } from "@/lib/modules";
import { initialDemo, demoXp, recordScore } from "@/lib/demo-engine";
import { earnedXpKeys } from "@/lib/xp-awards";
import {
  activityKey,
  recordActivity,
  recordThesisActivity,
  isActivityKey,
} from "@/lib/decks/learning-activities";
import { priceEarnings, equityMarketCap, FRANKING_EXAMPLE } from "@/lib/decks/valuation-mechanics";
import { pathwayProgress } from "@/lib/education-ecosystem";

describe("Phase 2 learning contract", () => {
  it("provides 60 complete slides while keeping permanent score ids", () => {
    const modules = MODULES.filter((m) => m.phase === 1);
    expect(modules.map((m) => m.n)).toEqual([5, 3, 7, 4]);
    for (const module of modules) {
      const deck = LESSON_DECKS[module.n]!;
      expect(deck.full).toBe(true);
      expect(deck.slides).toHaveLength(15);
      expect(deck.slides[6]?.question).toBeDefined();
      expect(deck.slides[9]?.question).toBeDefined();
      expect(deck.slides[11]?.thesis).toBeDefined();
      expect(deck.mastery).toHaveLength(3);
      for (const slide of deck.slides) {
        const words = [
          ...slide.points,
          ...(slide.tiles ?? []).flatMap((t) => [t.label, t.value, t.detail ?? ""]),
        ]
          .join(" ")
          .trim()
          .split(/\s+/);
        expect(words.length, slide.title).toBeLessThanOrEqual(50);
      }
    }
  });
  it("pays the twelve new activity identities 25 XP each, once only", () => {
    let state = initialDemo();
    for (const id of [5, 3, 7, 4])
      for (const act of ["quick", "dilemma", "thesis"] as const)
        state = recordActivity(state, id, act);
    expect(demoXp(state)).toBe(300);
    expect(earnedXpKeys(state, 0)).toHaveLength(12);
    expect(recordActivity(state, 5, "quick")).toBe(state);
    expect(recordActivity(state, 11, "quick")).toBe(state);
    expect(isActivityKey("activity:v2:11:quick")).toBe(false);
    expect(isActivityKey("activity:v2:4:other")).toBe(false);
  });
  it("retains old Phase 1 and mastery awards without changing course mastery", () => {
    let state = recordActivity(recordScore(initialDemo(), 5, 3), 1, "quick");
    const before = pathwayProgress(state).mastery;
    state = recordActivity(state, 5, "dilemma");
    expect(earnedXpKeys(state, 0)).toContain("lesson:5");
    expect(earnedXpKeys(state, 0)).toContain("activity:v2:1:quick");
    expect(demoXp(state)).toBe(150);
    expect(pathwayProgress(state).mastery).toBe(before);
    expect(demoXp(recordScore(state, 5, 2))).toBe(150);
  });
  it.each([5, 3, 7, 4])("requires a valid risk-aware thesis role for legacy module %i", (id) => {
    const spec = LESSON_DECKS[id]!.slides[11]!.thesis!;
    const valid: [string, string, string] = [
      spec.validAssets[0]!,
      spec.postures[0]!,
      spec.validRoles[0]!,
    ];
    const empty = initialDemo();
    expect(recordThesisActivity(empty, id, spec, [valid[0], valid[1], spec.roles[1]!])).toBe(empty);
    const recorded = recordThesisActivity(empty, id, spec, valid);
    expect(demoXp(recorded)).toBe(25);
    expect(earnedXpKeys(recorded, 0)).toEqual([activityKey(id, "thesis")]);
    expect(recorded.reflections[`guided-thesis:v2:${id}`]).toContain(
      "review the risks after three closes",
    );
    expect(demoXp(recordThesisActivity(recorded, id, spec, valid))).toBe(25);
  });
  it("preserves activity completion and the saved thesis using the existing workspace shape", () => {
    const spec = LESSON_DECKS[7]!.slides[11]!.thesis!;
    const old = {
      ...initialDemo(),
      scores: { "7": 2 },
      reflections: { "7": "Original reflection" },
      watchlist: ["CSL"],
    };
    const newState = recordThesisActivity(old, 7, spec, [
      "CSL",
      spec.postures[0]!,
      spec.validRoles[0]!,
    ]);
    const restored = JSON.parse(JSON.stringify(newState));
    expect(restored).toMatchObject(old);
    expect(demoXp(restored)).toBe(125);
    expect(earnedXpKeys(restored, 0)).toContain("activity:v2:7:thesis");
  });
  it("calculates P/E 15×, handles non-positive earnings and separates price from market cap", () => {
    expect(priceEarnings(45, 3)).toBe(15);
    expect(priceEarnings(45, 0)).toBeUndefined();
    expect(priceEarnings(45, -3)).toBeUndefined();
    expect(equityMarketCap(20, 1000000000)).toBe(20000000000);
    expect(equityMarketCap(200, 50000000)).toBe(10000000000);
  });
  it("traces the 30% illustrative tax credit without counting it as extra cash", () => {
    expect(FRANKING_EXAMPLE).toEqual({ profit: 100, tax: 30, cash: 70, credit: 30 });
    expect(FRANKING_EXAMPLE.cash + FRANKING_EXAMPLE.tax).toBe(FRANKING_EXAMPLE.profit);
  });
});
