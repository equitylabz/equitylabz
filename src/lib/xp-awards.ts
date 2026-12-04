import type { DemoState } from "./demo-engine";

/** Fixed XP amounts; the database claim_xp function enforces the same values and caps. */
export const XP_RULES = {
  lesson: 100,
  thesis: 20,
  thesisCap: 10,
  balanced: 50,
  balancedCap: 10,
  balancedMinScore: 70,
} as const;

/** Award keys the learner has earned in this classroom state. Each key pays once per account. */
export function earnedXpKeys(state: DemoState, diversification: number): string[] {
  const keys: string[] = [];
  for (let n = 1; n <= 10; n++) if ((state.scores[String(n)] ?? 0) >= 2) keys.push(`lesson:${n}`);
  const theses = state.orders.filter((o) => o.thesis.trim().length > 0).length;
  for (let i = 1; i <= Math.min(theses, XP_RULES.thesisCap); i++) keys.push(`thesis:${i}`);
  if (state.day >= 1 && diversification >= XP_RULES.balancedMinScore) keys.push(`balanced:${state.day}`);
  return keys;
}
