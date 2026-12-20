import type { FloorId, TowerEvidence, TowerStatus } from "./equity-tower";
import { RADAR_FLOOR } from "./equity-tower";
import type { DemoState } from "./demo-engine";
import { MODULES } from "./modules";
import { moduleCompleted } from "./module-progress";
import type { FeedSource } from "./portfolio";
import { gateRows, nextStep, type TowerTarget } from "./tower-steps";

/** Home owns no progress of its own: every figure here is derived from the Tower, the workspace or the closing feed. */

export type HomeAction =
  | { kind: "teacher"; label: string }
  | { kind: "tower"; label: string; task?: TowerTarget }
  | { kind: "learn"; label: string; module?: number }
  | { kind: "page"; label: string; to: "/watchlist" | "/portfolio" };

/** The single Home button: the same next task the Tower shows, or the Teacherboard for teachers. */
export function homeAction(isTeacher: boolean, status: TowerStatus, evidence: TowerEvidence | null): HomeAction {
  if (isTeacher) return { kind: "teacher", label: "Open Teacherboard" };
  const step = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  if (!step) return { kind: "tower", label: "Open the Equity Tower" };
  if (step.to === "/dashboard") return step.target ? { kind: "tower", label: step.title, task: step.target } : { kind: "tower", label: step.title };
  if (step.to === "/equityed") return step.module ? { kind: "learn", label: step.title, module: step.module } : { kind: "learn", label: step.title };
  return { kind: "page", label: step.title, to: step.to };
}

/** Compact floor line: how many of the current floor's tasks are done. No task list. */
export function floorSummary(status: TowerStatus, evidence: TowerEvidence | null) {
  const { floor, next, xp } = status;
  const progress = next ? Math.min(1, Math.max(0, (xp - floor.minXp) / Math.max(1, next.minXp - floor.minXp))) : 1;
  if (!next) return { progress, done: 0, total: 0, line: "Top floor reached", xpLine: "Top floor" };
  const rows = evidence ? gateRows(next.id, evidence) : [];
  const done = rows.filter((row) => row.done).length;
  const xpLine = status.xpToNext > 0 ? `${status.xpToNext} XP to ${next.name}` : `XP reached for ${next.name}`;
  return { progress, done, total: rows.length, line: `${done} of ${rows.length} tasks done for ${next.name}`, xpLine };
}

export type HomeMover = { code: string; name: string; etf: boolean; change: number };

/** Largest closing moves, up or down, among instruments the feed actually covers. */
export function topMovers(
  items: Record<string, { change: number } | undefined>,
  universe: readonly { code: string; name: string; etf: boolean }[],
  count = 3,
): HomeMover[] {
  return universe
    .flatMap((item) => {
      const quote = items[item.code];
      return quote && Number.isFinite(quote.change) ? [{ code: item.code, name: item.name, etf: item.etf, change: quote.change }] : [];
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change) || a.code.localeCompare(b.code))
    .slice(0, count);
}

/** Plain evidence label; never "live". */
export function evidenceLabel(source: FeedSource) {
  return source === "live" ? "Connected close" : source === "cached" ? "Saved close" : "Sample data";
}

export function modulesDone(state: Pick<DemoState, "scores">) {
  return { done: MODULES.filter((module) => moduleCompleted(state, module.n)).length, total: MODULES.length };
}

export function watchingCounts(watchlist: readonly string[], universe: readonly { code: string; etf: boolean }[]) {
  const saved = universe.filter((item) => watchlist.includes(item.code));
  const etfs = saved.filter((item) => item.etf).length;
  return { companies: saved.length - etfs, etfs };
}

export const PORTFOLIO_FLOOR: FloorId = 3;

/** Which shortcuts the student can use on their floor. Radar is a real lock; Portfolio is guidance only. */
export function shortcutAccess(status: TowerStatus, isTeacher: boolean) {
  return {
    radarLocked: !status.radarUnlocked,
    radarFloor: RADAR_FLOOR,
    portfolioEarly: !isTeacher && status.floor.id < PORTFOLIO_FLOOR,
    competition: isTeacher || status.competitionUnlocked,
  };
}
