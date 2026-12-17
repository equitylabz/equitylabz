import type { DemoState } from "./demo-engine";
import { ACTIVITY_XP, isActivityKey } from "./decks/learning-activities";

/** Fixed XP amounts; the database claim_xp function enforces the same values and caps. */
export const XP_RULES = {
  lesson: 100,
  activity: ACTIVITY_XP,
  thesis: 10,
  thesisCap: 10,
  balanced: 25,
  balancedCap: 10,
  balancedMinScore: 70,
  firstOrder: 20,
  pulseDay: 5,
  pulseCap: 20,
} as const;

/** Award keys the learner has earned in this classroom state. Each key pays once per account. */
export function earnedXpKeys(state: DemoState, diversification: number): string[] {
  const keys: string[] = [];
  for (let n = 1; n <= 10; n++) if ((state.scores[String(n)] ?? 0) >= 2) keys.push(`lesson:${n}`);
  const theses = state.orders.filter((o) => o.thesis.trim().length > 0).length;
  for (let i = 1; i <= Math.min(theses, XP_RULES.thesisCap); i++) keys.push(`thesis:${i}`);
  if (state.day >= 1 && diversification >= XP_RULES.balancedMinScore)
    keys.push(`balanced:${state.day}`);
  if (state.orders.some((o) => o.status === "filled" && o.thesis.trim().length > 0)) keys.push("order:first");
  for (const day of [...new Set(state.pulseDays ?? [])].sort().slice(0, XP_RULES.pulseCap)) keys.push(`pulse:${day}`);
  for (const [key, value] of Object.entries(state.reflections))
    if (isActivityKey(key) && value === "earned") keys.push(key);
  return keys;
}
