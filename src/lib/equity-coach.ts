import { z } from "zod";
import { quote, quadrant } from "./demo-market";
import type { DemoState } from "./demo-engine";
import { diversificationBreakdown } from "./classroom-learning";

export const coachIdentitySchema = z.object({
  nickname: z.string().trim().min(1).max(24),
  tone: z.enum(["encouraging", "curious", "concise"]),
  goal: z.enum(["evidence", "diversification", "reflection"]),
  avatar: z.enum(["ava", "mia", "noah", "leo", "ari", "sam"]).default("ava"),
  personality: z.enum(["encourager", "challenger", "analyst"]).default("encourager"),
});
export type CoachIdentity = z.infer<typeof coachIdentitySchema>;
export const DEFAULT_COACH: CoachIdentity = {
  nickname: "Ava",
  tone: "encouraging",
  goal: "evidence",
  avatar: "ava",
  personality: "encourager",
};
export const COACH_AVATARS = [
  { id: "ava", label: "Ava", gender: "female", detail: "Warm and observant" },
  { id: "mia", label: "Mia", gender: "female", detail: "Bright and curious" },
  { id: "noah", label: "Noah", gender: "male", detail: "Calm and practical" },
  { id: "leo", label: "Leo", gender: "male", detail: "Direct and thoughtful" },
  { id: "ari", label: "Ari", gender: "neutral", detail: "Creative and reflective" },
  { id: "sam", label: "Sam", gender: "neutral", detail: "Clear and analytical" },
] as const;
export const COACH_PERSONALITIES = [
  {
    value: "encourager",
    label: "Encourager",
    tone: "encouraging",
    detail: "Cheers you on, celebrates good process, and helps you take the next small step.",
  },
  {
    value: "challenger",
    label: "Challenger",
    tone: "curious",
    detail: "Asks tough follow-up questions and stress-tests your reasoning before you act.",
  },
  { value: "analyst", label: "Analyst", tone: "concise", detail: "Focuses on numbers, comparisons and evidence, explained in plain language." },
] as const;
export const COACH_TONES = [
  { value: "encouraging", label: "Encouraging", detail: "Small steps, supportive questions" },
  { value: "curious", label: "Curious", detail: "Look closer, question assumptions" },
  { value: "concise", label: "Concise", detail: "Clear facts, one next question" },
] as const;
export const COACH_GOALS = [
  { value: "evidence", label: "Read market evidence" },
  { value: "diversification", label: "Understand portfolio balance" },
  { value: "reflection", label: "Reflect on decisions" },
] as const;
export const workshopSchema = z.object({
  code: z.string().max(12),
  decision: z.enum(["investigate", "practice", "wait"]),
  observation: z.string().max(200),
  evidence: z.string().max(200),
  uncertainty: z.string().max(200),
  fit: z.string().max(200),
  review: z.string().max(200),
});
export type Workshop = z.infer<typeof workshopSchema>;
export const EMPTY_WORKSHOP: Workshop = {
  code: "BHP",
  decision: "investigate",
  observation: "",
  evidence: "",
  uncertainty: "",
  fit: "",
  review: "",
};
export const coachWorkspaceSchema = z.object({
  draft: workshopSchema.default(EMPTY_WORKSHOP),
  entries: z
    .array(
      z.object({ id: z.string(), day: z.number().int().nonnegative(), workshop: workshopSchema }),
    )
    .max(30)
    .default([]),
});
export type CoachWorkspace = z.infer<typeof coachWorkspaceSchema>;
export const EMPTY_COACH_WORKSPACE: CoachWorkspace = { draft: EMPTY_WORKSHOP, entries: [] };

export function workshopChecks(workshop: Workshop) {
  return (["observation", "evidence", "uncertainty", "fit", "review"] as const).map((key) => ({
    key,
    recorded: workshop[key].trim().length > 0,
  }));
}
export function workshopThesis(workshop: Workshop) {
  return [
    workshop.observation,
    workshop.evidence,
    workshop.uncertainty,
    workshop.fit,
    workshop.review,
  ]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" ");
}
/** Coverage is not an assessment of the truth or quality of a student's argument. */
export function workshopReady(workshop: Workshop) {
  return workshopChecks(workshop).every((c) => c.recorded) && Boolean(quote(workshop.code, 0));
}
export function etfReminder(percent: number) {
  return { target: 40, percent, met: percent >= 40, blocking: false as const };
}
export type CoachObservationOverride = { code: string; price: number; change: number; volume: number; label: string };
export function coachContext(
  state: DemoState,
  code: string,
  module: number,
  thesis: string,
  tone: CoachIdentity["tone"],
  prices: Record<string, number> = {},
  observationOverride?: CoachObservationOverride,
) {
  const instrument = quote(code, state.day);
  const health = diversificationBreakdown(state, prices);
  const equity =
    state.cash +
    Object.entries(state.holdings).reduce(
      (sum, [ticker, quantity]) =>
        sum + quantity * (prices[ticker] ?? quote(ticker, state.day)?.price ?? 0),
      0,
    );
  return {
    module,
    health: health.score,
    corePercent: health.corePercent,
    maxCompanyPercent: health.maxCompanyPercent,
    thesis: thesis.slice(0, 1000),
    tone,
    cashPercent: equity > 0 ? (100 * state.cash) / equity : 0,
    ...(observationOverride?.code === code
      ? { observation: { price: observationOverride.price, change: observationOverride.change, volume: observationOverride.volume, quadrant: quadrant(observationOverride.change, observationOverride.volume), day: state.day, label: observationOverride.label } }
      : instrument
        ? { observation: { price: instrument.price, change: instrument.change, volume: instrument.volume, quadrant: quadrant(instrument.change, instrument.volume), day: state.day } }
        : {}),
  };
}
export function contextualQuestions(state: DemoState, code: string, goal: CoachIdentity["goal"]) {
  const questions = [
    {
      prompt: "Explain price and relative volume",
      label: `What do ${code}'s price and volume show?`,
      module: 5,
      topic: "Notice",
    },
    {
      prompt: "Check My $10k Sandbox Diversification",
      label: "How balanced is my practice portfolio?",
      module: 2,
      topic: "Explain",
    },
    {
      prompt: "Explain cash and opportunity cost",
      label: "What is the trade-off of keeping virtual cash?",
      module: 1,
      topic: "Decide",
    },
    {
      prompt: "Critique My Virtual Radar Thesis",
      label: "What is missing from my reasoning?",
      module: 5,
      topic: "Review",
    },
  ];
  if (state.orders.length > 0)
    questions.push({
      prompt: "Review latest simulation decision",
      label: "How should I review my latest decision?",
      module: 5,
      topic: "Review",
    });
  const first = goal === "diversification" ? 1 : goal === "reflection" ? 3 : 0;
  return [...questions.slice(first, first + 1), ...questions.filter((_, index) => index !== first)];
}
