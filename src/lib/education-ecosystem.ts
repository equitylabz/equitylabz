import { z } from "zod";
import type { DemoState } from "./demo-engine";
import { diversificationHealth } from "./classroom-learning";
import { MODULES } from "./modules";
import { quote } from "./demo-market";
import { sampleDefenseSchema } from "./competition-defense";

export const RUBRIC_LEVELS = ["Emerging", "Developing", "Proficient", "Exemplary"] as const;
export const CRITERIA = ["evidence", "uncertainty", "reflection"] as const;
export type RubricCriterion = (typeof CRITERIA)[number];
export const educationSchema = z.object({
  cohorts: z.array(z.object({
    id: z.string(), school: z.string(), name: z.string(), code: z.string().regex(/^\d{6}$/),
    track: z.enum(["foundation", "senior"]),
  })).max(100),
  selectedCohort: z.string(),
  consentEvents: z.array(z.object({
    cohortId: z.string(), learnerId: z.string(), scope: z.enum(["participation", "challenge"]),
    approved: z.boolean(), at: z.string().datetime(),
  })).max(2000),
  feedback: z.record(z.string(), z.object({
    evidence: z.enum(RUBRIC_LEVELS), uncertainty: z.enum(RUBRIC_LEVELS), reflection: z.enum(RUBRIC_LEVELS),
    note: z.string().max(1000), at: z.string().datetime(),
  })),
  defenses: z.record(z.string(), sampleDefenseSchema).default({}),
});
export type EducationState = z.infer<typeof educationSchema>;
export type Cohort = EducationState["cohorts"][number];
export type Feedback = EducationState["feedback"][string];
export const initialEducation = (): EducationState => ({
  cohorts: [
    { id: "coast-10", school: "Coral Coast demo school", name: "Year 10 Commerce A", code: "620104", track: "foundation" },
    { id: "coast-11", school: "Coral Coast demo school", name: "Year 11 Business B", code: "620115", track: "senior" },
    { id: "range-10", school: "Northern Range demo school", name: "Year 10 Economics", code: "720106", track: "foundation" },
  ],
  selectedCohort: "coast-10", consentEvents: [], feedback: {}, defenses: {},
});
export function selectedCohort(education: EducationState) {
  return education.cohorts.find((c) => c.id === education.selectedCohort) ?? education.cohorts[0];
}
export const learnerKey = (cohortId: string, learnerId: string) => `${cohortId}:${learnerId}`;
export function sampleConsent(education: EducationState, cohortId: string, learnerId: string, scope: "participation" | "challenge") {
  return [...education.consentEvents].reverse().find((e) => e.cohortId === cohortId && e.learnerId === learnerId && e.scope === scope)?.approved ?? false;
}
export function acknowledge(education: EducationState, cohortId: string, learnerId: string, scope: "participation" | "challenge", approved: boolean, at: string): EducationState {
  return { ...education, consentEvents: [...education.consentEvents.slice(-1999), { cohortId, learnerId, scope, approved, at }] };
}
/** Codes are unique in this device's sample cohorts, not production join codes. */
export function newSampleCode(existing: string[], random: () => number = Math.random) {
  for (let i = 0; i < 100; i++) {
    const code = String(Math.floor(Math.max(0, Math.min(random(), 0.999999999)) * 900000) + 100000);
    if (!existing.includes(code)) return code;
  }
  throw new Error("No unused sample code found. Please try again.");
}
export function pathwayProgress(state: DemoState) {
  const completed = MODULES.filter((m) => (state.scores[String(m.n)] ?? 0) >= 2).length;
  // Unattempted modules count as zero: a single perfect quiz cannot establish course mastery.
  const mastery = MODULES.reduce((sum, m) => sum + (state.scores[String(m.n)] ?? 0), 0) / 30 * 100;
  const theses = state.orders.filter((o) => o.thesis.trim()).length;
  const diversification = diversificationHealth(state);
  return { completed, mastery, theses, diversification,
    eligible: completed === 10 && mastery >= 75 && theses >= 3 && diversification >= 70 };
}
export type Learner = {
  id: string; handle: string; completed: number; mastery: number; diversification: number;
  theses: { ticker: string; text: string }[]; reflections: string[];
  allocation: { label: string; value: number }[];
};
export function cohortLearners(cohort: Cohort, state: DemoState): Learner[] {
  const samples: Learner[] = [
    { id: "river", handle: "River07", completed: 10, mastery: 89, diversification: 84,
      theses: [
        { ticker: "BHP", text: "BHP rose with above-average volume; I will compare Materials sector evidence before reviewing my hypothesis." },
        { ticker: "VAS", text: "A broad fund spreads company exposure, but still carries market risk." },
        { ticker: "CSL", text: "A quieter decline does not prove a price floor; I will examine disclosures." },
      ], reflections: ["The sector rose too; I cannot attribute the whole move to company news. I would compare several closes."],
      allocation: [{ label: "Core ETFs", value: 5000 }, { label: "Materials", value: 1400 }, { label: "Health care", value: 1200 }, { label: "Cash", value: 2400 }] },
    { id: "banksia", handle: "Banksia12", completed: 7, mastery: 78, diversification: 91,
      theses: [{ ticker: "CBA", text: "CBA drifted higher on lower volume; I will check whether Financials show the same pattern." }],
      reflections: ["Usual volume did not match the price move. I need more disclosure evidence, not a stronger prediction."],
      allocation: [{ label: "Core ETFs", value: 6000 }, { label: "Financials", value: 1000 }, { label: "Cash", value: 3000 }] },
  ];
  if (cohort.id !== "coast-10") return [...samples, {
    id: "coral", handle: "Coral21", completed: 5, mastery: 67, diversification: 76,
    theses: [{ ticker: "WDS", text: "Energy moved with the broader sector; I will compare the company disclosure with sector conditions." }],
    reflections: ["One close is not enough to establish a reliable explanation."],
    allocation: [{ label: "Core ETFs", value: 4000 }, { label: "Energy", value: 1000 }, { label: "Cash", value: 5000 }],
  }];
  const progress = pathwayProgress(state);
  return [{ id: "simulation", handle: "Your_simulation", ...progress,
    theses: state.orders.filter((o) => o.thesis.trim()).map((o) => ({ ticker: o.code, text: o.thesis })),
    reflections: state.orders.filter((o) => o.review?.trim()).map((o) => o.review ?? ""),
    allocation: [{ label: "Cash", value: state.cash }, ...Object.entries(state.holdings).filter(([, qty]) => qty > 0).map(([code, qty]) => ({ label: code, value: qty * (quote(code, state.day)?.price ?? 0) }))],
  }, ...samples];
}
export function learnerMeetsCriteria(learner: Learner) {
  return learner.completed === 10 && learner.mastery >= 75 && learner.theses.length >= 3 && learner.diversification >= 70;
}
export function csvCell(value: string | number) {
  const text = String(value);
  const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function assessmentCsv(cohort: Cohort, learners: Learner[], education: EducationState) {
  return [
    "Sample only,Handle,Class code,Module completion %,Mastery quiz average %,Diversification,Thesis count,Evidence rubric,Uncertainty rubric,Reflection rubric,Teacher note",
    ...learners.map((s) => {
      const f = education.feedback[learnerKey(cohort.id, s.id)];
      return ["Fictional classroom", s.handle, cohort.code, s.completed * 10, Math.round(s.mastery), s.diversification, s.theses.length,
        f?.evidence ?? "Not graded", f?.uncertainty ?? "Not graded", f?.reflection ?? "Not graded", f?.note ?? ""].map(csvCell).join(",");
    }),
  ].join("\r\n");
}