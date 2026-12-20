import { MODULES } from "./modules";
import { FLOORS } from "./equity-tower";
import { demoXp, type DemoState } from "./demo-engine";
import { balancedMasteryScore, simulationMetrics } from "./competition";
import { csvCell, type Learner } from "./education-ecosystem";
import type { StudentProgress } from "./teacherboard";

export type ScoreParts = { total: number; riskReturn: number; diversification: number; mastery: number };
export type ScoreCard = {
  id: string;
  handle: string;
  /** Fictional classroom sample: never a real record or an issued certificate. */
  sample: boolean;
  floor: { id: number; name: string } | null;
  xp: number;
  modules: { n: number; position: number; title: string; passed: boolean }[];
  modulesPassed: number;
  score: ScoreParts;
  theses: number;
  /** Place among classmates by Balanced Mastery score; null until the student has a score. */
  rank: { place: number; of: number } | null;
  certificate: { earned: boolean; date: string | null };
  defense: "none" | "submitted" | "endorsed";
  portfolio: { closeDate: string; value: number; etfPercent: number } | null;
};

type Ranked = { id: string; score: ScoreParts };
/** 1 + the classmates strictly ahead: higher score, or the same score with higher diversification. Equal students share a place. */
export function classRank(student: Ranked, classmates: readonly Ranked[]): { place: number; of: number } | null {
  if (student.score.total <= 0) return null;
  const ahead = classmates.filter((c) => c.id !== student.id && (c.score.total > student.score.total ||
    (c.score.total === student.score.total && c.score.diversification > student.score.diversification))).length;
  return { place: ahead + 1, of: Math.max(classmates.length, 1) };
}

function moduleList(passed: (n: number) => boolean) {
  return [...MODULES].sort((a, b) => a.position - b.position).map((m) => ({ n: m.n, position: m.position, title: m.title, passed: passed(m.n) }));
}
/** The completion certificate needs all ten modules passed, nothing less. */
export function certificateFor(modulesPassed: number, date: string | null) {
  const earned = modulesPassed >= MODULES.length;
  return { earned, date: earned ? date : null };
}

export function scoreCard(student: StudentProgress, classmates: readonly StudentProgress[]): ScoreCard {
  const modules = moduleList((n) => student.modules.includes(n));
  const passed = modules.filter((m) => m.passed).length;
  return {
    id: student.id, handle: student.handle, sample: false,
    floor: { id: student.floor, name: student.floorName },
    xp: student.xp, modules, modulesPassed: passed,
    score: student.score, theses: student.theses,
    rank: classRank(student, classmates),
    certificate: certificateFor(passed, student.completedOn),
    defense: student.defense,
    portfolio: student.portfolio ? { closeDate: student.portfolio.closeDate, value: student.portfolio.value, etfPercent: student.portfolio.etfPercent } : null,
  };
}

/** Fictional extras for the guest classroom's sample learners. */
const SAMPLE_EXTRAS: Record<string, { xp: number; riskReturn: number; floor: number }> = {
  river: { xp: 1920, riskReturn: 72, floor: 7 },
  banksia: { xp: 1180, riskReturn: 65, floor: 5 },
  coral: { xp: 760, riskReturn: 70, floor: 4 },
};
function sampleParts(learner: Learner, state: DemoState): { xp: number; score: ScoreParts; floor: ScoreCard["floor"] } {
  if (learner.id === "simulation") {
    const m = simulationMetrics(state);
    return { xp: demoXp(state), floor: null, score: { ...m, total: balancedMasteryScore(m.riskReturn, m.diversification, m.mastery).total } };
  }
  const extra = SAMPLE_EXTRAS[learner.id] ?? { xp: 0, riskReturn: 0, floor: 1 };
  const floor = FLOORS.find((f) => f.id === extra.floor);
  return {
    xp: extra.xp, floor: floor ? { id: floor.id, name: floor.name } : null,
    score: { riskReturn: extra.riskReturn, diversification: learner.diversification, mastery: learner.mastery,
      total: balancedMasteryScore(extra.riskReturn, learner.diversification, learner.mastery).total },
  };
}
/** Guest classroom card: sample learners plus this device's practice progress; never certifies anything. */
export function sampleScoreCard(learner: Learner, learners: readonly Learner[], state: DemoState): ScoreCard {
  const parts = sampleParts(learner, state);
  const inOrder = [...MODULES].sort((a, b) => a.position - b.position);
  const modules = moduleList((n) => learner.id === "simulation" ? (state.scores[String(n)] ?? 0) >= 2 : inOrder.findIndex((m) => m.n === n) < learner.completed);
  const passed = modules.filter((m) => m.passed).length;
  return {
    id: learner.id, handle: learner.handle, sample: true, floor: parts.floor, xp: parts.xp, modules, modulesPassed: passed,
    score: parts.score, theses: learner.theses.length,
    rank: classRank({ id: learner.id, score: parts.score }, learners.map((l) => ({ id: l.id, score: sampleParts(l, state).score }))),
    certificate: certificateFor(passed, null), defense: "none", portfolio: null,
  };
}

const DEFENSE_LABEL = { none: "Not submitted", submitted: "Submitted", endorsed: "Endorsed by teacher" } as const;
export const EVIDENCE_NOTE = "Equitylabz learning evidence. University, early-offer and bursary recognition is unconfirmed.";
/** One row per student, built from the same summary the card shows. */
export function evidenceCsv(classInfo: { name: string; code: string }, cards: readonly ScoreCard[], generatedOn: string) {
  const header = ["Record", "Handle", "Class", "Class code", "Tower floor", "Job title", "XP", "Modules completed (of 10)", "Modules passed",
    "Mastery check average %", "Trade reasons written", "Diversification (0-100)", "Risk-adjusted return (0-100)", "Balanced Mastery score",
    "Class rank", "Class size", "Completion certificate", "Certificate date", "Portfolio defense", "Last recorded close",
    "Portfolio value at close (A$)", "ETF share at close %", "Generated"];
  const rows = cards.map((c) => [
    c.sample ? "Fictional classroom sample" : EVIDENCE_NOTE, c.handle, classInfo.name, classInfo.code, c.floor?.id ?? "", c.floor?.name ?? "", c.xp,
    c.modulesPassed, c.modules.filter((m) => m.passed).map((m) => `${m.position}. ${m.title}`).join("; "),
    Math.round(c.score.mastery), c.theses, Math.round(c.score.diversification), Math.round(c.score.riskReturn), c.score.total.toFixed(2),
    c.rank?.place ?? "Not ranked yet", c.rank?.of ?? "", c.certificate.earned ? "Earned" : "Not yet earned", c.certificate.date?.slice(0, 10) ?? "",
    DEFENSE_LABEL[c.defense], c.portfolio?.closeDate ?? "", c.portfolio ? Math.round(c.portfolio.value) : "", c.portfolio ? Math.round(c.portfolio.etfPercent) : "",
    generatedOn,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}
