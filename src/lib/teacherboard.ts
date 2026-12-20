import { z } from "zod";
import { MODULES } from "./modules";
import { INSTRUMENTS } from "./demo-market";

/** A student is flagged after this many days with no recorded activity. */
export const NUDGE_DAYS = 7;
export const ETF_TARGET_PERCENT = 40;

export const TEACHERBOARD_TABS = ["class", "students", "portfolios", "lessons"] as const;
export type TeacherboardTab = (typeof TEACHERBOARD_TABS)[number];
export function teacherboardTab(value: string | undefined): TeacherboardTab {
  return TEACHERBOARD_TABS.find((t) => t === value) ?? "class";
}

export type PortfolioSummary = { closeDate: string; value: number; cash: number; etfPercent: number; holdings: number };
export type StudentProgress = {
  id: string;
  handle: string;
  floor: number;
  floorName: string;
  xp: number;
  modulesPassed: number;
  lastActive: string | null;
  mustChangePassword: boolean;
  portfolio: PortfolioSummary | null;
  /** Permanent module numbers the student has passed. */
  modules: number[];
  /** When the tenth module was passed, or null while the course is unfinished. */
  completedOn: string | null;
  /** The Balanced Mastery score the student sees on Competition, from their saved practice work. */
  score: { total: number; riskReturn: number; diversification: number; mastery: number };
  theses: number;
  defense: "none" | "submitted" | "endorsed";
};

export const temporaryPasswordSchema = z.string().min(8).max(128);

/** Why a student needs a nudge, or null when they are on track. */
export function nudgeReason(s: Pick<StudentProgress, "lastActive" | "mustChangePassword">, now: Date): string | null {
  if (s.mustChangePassword) return "Has not set their own password yet";
  if (!s.lastActive) return "No activity recorded yet";
  const days = Math.floor((now.getTime() - new Date(s.lastActive).getTime()) / 86_400_000);
  return days >= NUDGE_DAYS ? `No activity for ${days} days` : null;
}

export function headline(students: readonly StudentProgress[], toReview: number, now: Date) {
  const total = students.length;
  return {
    students: total,
    averageXp: total ? Math.round(students.reduce((sum, s) => sum + s.xp, 0) / total) : 0,
    nudges: students.filter((s) => nudgeReason(s, now) !== null).length,
    toReview,
  };
}

export type StudentSort = "handle" | "floor" | "xp" | "active";
/** Handle A–Z; floor and XP highest first; activity longest-quiet first so stuck students lead. */
export function sortStudents(students: readonly StudentProgress[], by: StudentSort): StudentProgress[] {
  const byHandle = (a: StudentProgress, b: StudentProgress) => a.handle.localeCompare(b.handle);
  return [...students].sort((a, b) => {
    if (by === "floor") return b.floor - a.floor || b.xp - a.xp || byHandle(a, b);
    if (by === "xp") return b.xp - a.xp || byHandle(a, b);
    if (by === "active") return (a.lastActive ?? "").localeCompare(b.lastActive ?? "") || byHandle(a, b);
    return byHandle(a, b);
  });
}

/** Modules passed, counted from the once-only lesson awards. */
export function passedModules(awardKeys: readonly string[]) {
  return MODULES.filter((m) => awardKeys.includes(`lesson:${m.n}`)).map((m) => m.n);
}
export function modulesPassed(awardKeys: readonly string[]) {
  return passedModules(awardKeys).length;
}

export type ModuleResult = { n: number; position: number; title: string; passed: number; quick: number; dilemma: number; thesis: number };
/** Class totals per module in course order; each inner list is one student's award keys. */
export function moduleResults(classAwardKeys: readonly (readonly string[])[]): ModuleResult[] {
  const count = (key: string) => classAwardKeys.filter((keys) => keys.includes(key)).length;
  return [...MODULES]
    .sort((a, b) => a.position - b.position)
    .map((m) => ({
      n: m.n,
      position: m.position,
      title: m.title,
      passed: count(`lesson:${m.n}`),
      quick: count(`activity:v2:${m.n}:quick`),
      dilemma: count(`activity:v2:${m.n}:dilemma`),
      thesis: count(`activity:v2:${m.n}:thesis`),
    }));
}

export type CloseHolding = { code: string; name: string; etf: boolean; shares: number; price: number | null; value: number | null; weight: number | null };
/** Holdings valued only at the student's last recorded close; a ticker missing from that close stays unpriced. */
export function closeHoldings(holdings: Record<string, number>, quotes: Record<string, { price: number }>, equity: number) {
  const rows: CloseHolding[] = Object.entries(holdings)
    .filter(([, shares]) => shares > 0)
    .map(([code, shares]) => {
      const instrument = INSTRUMENTS.find((i) => i.code === code);
      const price = quotes[code]?.price ?? null;
      const value = price === null ? null : shares * price;
      return { code, name: instrument?.name ?? code, etf: instrument?.etf ?? false, shares, price, value, weight: value === null || equity <= 0 ? null : (value / equity) * 100 };
    })
    .sort((a, b) => Number(b.etf) - Number(a.etf) || a.code.localeCompare(b.code));
  const etfValue = rows.filter((r) => r.etf).reduce((sum, r) => sum + (r.value ?? 0), 0);
  return { rows, etfPercent: equity > 0 ? (etfValue / equity) * 100 : 0 };
}
