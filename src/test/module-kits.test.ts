import { describe, expect, it } from "vitest";
import { ACARA_V9, MODULE_KITS, gradeAssessment } from "@/lib/module-kits";

describe("Module teaching kits", () => {
  it("gives all ten modules a guide, slides, activity, 5-question assessment and ACARA v9 codes", () => {
    for (let n = 1; n <= 10; n++) {
      const kit = MODULE_KITS[n];
      if (!kit) throw new Error(`Missing kit ${n}`);
      expect(kit.guide.length).toBeGreaterThan(0);
      expect(kit.slides.length).toBeGreaterThanOrEqual(5);
      expect(kit.activity.steps.length).toBeGreaterThan(0);
      expect(kit.assessment).toHaveLength(5);
      for (const q of kit.assessment) expect(q.options[q.answer]).toBeDefined();
      for (const code of kit.acara) expect(ACARA_V9[code]).toBeDefined();
    }
  });
  it("passes at 4 of 5 and fails at 3 of 5", () => {
    const qs = MODULE_KITS[1]!.assessment;
    const right = Object.fromEntries(qs.map((q, i) => [i, q.answer]));
    expect(gradeAssessment(qs, right)).toEqual({ correct: 5, total: 5, passed: true });
    expect(gradeAssessment(qs, { ...right, 0: (qs[0]!.answer + 1) % 3 }).passed).toBe(true);
    expect(gradeAssessment(qs, { ...right, 0: (qs[0]!.answer + 1) % 3, 1: (qs[1]!.answer + 1) % 3 }).passed).toBe(false);
  });
});
