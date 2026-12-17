import type { DemoState } from "../demo-engine";
import type { ThesisSpec } from "./types";
export const ACTIVITY_MODULES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const ACTIVITY_TYPES = ["quick", "dilemma", "thesis"] as const;
/** XP for each in-module task (quick check, dilemma, guided thesis); claim_xp pays the same amount. */
export const ACTIVITY_XP = 50;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];
export function activityKey(n: number, activity: ActivityType) {
  return `activity:v2:${n}:${activity}`;
}
export function isActivityKey(key: string) {
  return /^activity:v2:(10|[1-9]):(quick|dilemma|thesis)$/.test(key);
}
export function recordActivity(state: DemoState, n: number, activity: ActivityType): DemoState {
  if (!ACTIVITY_MODULES.some((id) => id === n)) return state;
  const key = activityKey(n, activity);
  return state.reflections[key] === "earned"
    ? state
    : { ...state, reflections: { ...state.reflections, [key]: "earned" } };
}
export function validateThesis(spec: ThesisSpec, selection: [string, string, string]) {
  const [asset, posture, role] = selection;
  const complete =
    spec.assets.includes(asset) && spec.postures.includes(posture) && spec.roles.includes(role);
  const valid = complete && spec.validAssets.includes(asset) && spec.validRoles.includes(role);
  return {
    complete,
    valid,
    text: complete
      ? `I am investigating ${asset} with ${posture} classroom observation for ${role}; I will verify the data and review the risks after three closes.`
      : "Choose one chip in each column to assemble your evidence-based sentence.",
  };
}
export function feeGrowth(
  principal: number,
  annualReturn: number,
  feePercent: number,
  years: number,
) {
  return principal * Math.pow((1 + annualReturn / 100) * (1 - feePercent / 100), years);
}
export function weightedLoss(weightPercent: number, fallPercent: number) {
  return (weightPercent * fallPercent) / 100;
}

export function recordThesisActivity(
  state: DemoState,
  n: number,
  spec: ThesisSpec,
  selection: [string, string, string],
): DemoState {
  const checked = validateThesis(spec, selection);
  if (!checked.valid || !ACTIVITY_MODULES.some((id) => id === n)) return state;
  const earned = recordActivity(state, n, "thesis");
  return {
    ...earned,
    reflections: { ...earned.reflections, [`guided-thesis:v2:${n}`]: checked.text },
  };
}
