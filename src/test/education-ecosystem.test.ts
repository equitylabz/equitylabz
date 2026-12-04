import { describe, expect, it } from "vitest";
import { initialDemo, type DemoState } from "@/lib/demo-engine";
import {
  acknowledge,
  assessmentCsv,
  cohortLearners,
  educationSchema,
  initialEducation,
  newSampleCode,
  pathwayProgress,
  sampleConsent,
} from "@/lib/education-ecosystem";

const readyState = (): DemoState => ({
  ...initialDemo(),
  cash: 6084,
  holdings: { VAS: 39 },
  scores: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), 3])),
  orders: Array.from({ length: 3 }, (_, i) => ({
    id: String(i),
    code: "VAS",
    side: "buy",
    quantity: 1,
    thesis: "Compare sector evidence.",
    quadrant: "High-Conviction Expansion",
    placedDay: 0,
    status: "filled",
  })),
});
describe("Education ecosystem sample rules", () => {
  it("requires all ten passed modules", () => {
    const state = readyState();
    expect(pathwayProgress(state).eligible).toBe(true);
    state.scores["10"] = 1;
    expect(pathwayProgress(state).eligible).toBe(false);
  });
  it("requires at least 75% mastery across all ten three-question checks", () => {
    const state = readyState();
    state.scores = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [String(i + 1), i < 3 ? 3 : 2]),
    );
    expect(pathwayProgress(state).mastery).toBeCloseTo(76.6667, 3);
    expect(pathwayProgress(state).eligible).toBe(true);
    state.scores["1"] = 2;
    expect(pathwayProgress(state).mastery).toBeCloseTo(73.3333, 3);
    expect(pathwayProgress(state).eligible).toBe(false);
    expect(pathwayProgress({ ...initialDemo(), scores: { "1": 3 } }).mastery).toBe(10);
  });
  it("requires three non-empty logged theses", () => {
    const state = readyState();
    expect(pathwayProgress(state).theses).toBe(3);
    expect(pathwayProgress({ ...state, orders: state.orders.slice(0, 2) }).eligible).toBe(false);
    expect(
      pathwayProgress({ ...state, orders: state.orders.map((o) => ({ ...o, thesis: " " })) })
        .theses,
    ).toBe(0);
  });
  it("requires diversification at least 70", () => {
    const state = readyState();
    expect(pathwayProgress(state).diversification).toBe(82);
    expect(pathwayProgress({ ...state, holdings: {}, cash: 10000 }).eligible).toBe(false);
  });
  it("keeps each sample consent scope separate, records revocation and isolates cohorts", () => {
    const original = initialEducation();
    const approved = acknowledge(
      original,
      "coast-10",
      "river",
      "participation",
      true,
      "2026-12-02T06:18:00.000Z",
    );
    expect(sampleConsent(approved, "coast-10", "river", "participation")).toBe(true);
    expect(sampleConsent(approved, "coast-10", "river", "challenge")).toBe(false);
    expect(sampleConsent(approved, "coast-11", "river", "participation")).toBe(false);
    const revoked = acknowledge(
      approved,
      "coast-10",
      "river",
      "participation",
      false,
      "2026-12-02T06:19:00.000Z",
    );
    expect(sampleConsent(revoked, "coast-10", "river", "participation")).toBe(false);
    expect(revoked.consentEvents).toHaveLength(2);
    expect(original.consentEvents).toHaveLength(0);
    expect(educationSchema.safeParse(revoked).success).toBe(true);
  });
  it("generates six-digit sample codes and retries collisions", () => {
    expect(newSampleCode([], () => 0)).toBe("100000");
    let call = 0;
    expect(newSampleCode(["100000"], () => (call++ === 0 ? 0 : 0.5))).toBe("550000");
    expect(() => newSampleCode(["100000"], () => 0)).toThrow();
  });
  it("exports per-cohort teacher feedback and protects spreadsheet cells", () => {
    const education = initialEducation();
    const cohort = education.cohorts[0];
    if (!cohort) throw new Error("Missing cohort");
    education.feedback["coast-10:river"] = {
      evidence: "Proficient",
      uncertainty: "Developing",
      reflection: "Exemplary",
      note: '=HYPERLINK("unsafe")',
      at: "2026-12-02T06:18:00.000Z",
    };
    const csv = assessmentCsv(cohort, cohortLearners(cohort, initialDemo()), education);
    expect(csv).toContain('"620104","100","89","84","3","Proficient","Developing","Exemplary"');
    expect(csv).toContain(`"'=HYPERLINK(""unsafe"")"`);
  });
});
