import { FLOORS, GATES, moduleAt, type FloorId, type TowerEvidence, type TowerStatus } from "./equity-tower";
import { gateRows, nextStep, type StepLink, type TowerStep } from "./tower-steps";

export type PractiseIcon = "watch" | "reason" | "module" | "thesis" | "order" | "radar" | "compare" | "spread" | "balance" | "review" | "defend" | "pulse" | "class";

/** What a student reads when they tap a floor: the job, where it leads, and what is practised there. */
export type FloorBriefing = {
  who: string;
  work: string;
  subjects: string;
  pathway: string;
  /** Three short things practised on this floor. The checklist, not this list, decides promotion. */
  practise: { icon: PractiseIcon; text: string }[];
  /** Where "Revisit this floor's tasks" goes once the floor is behind the student. */
  revisit: { to: StepLink; module?: number };
};

const lesson = (position: number) => {
  const n = moduleAt(position)?.n;
  return n === undefined ? {} : { module: n };
};

export const FLOOR_BRIEFINGS: Record<FloorId, FloorBriefing> = {
  1: {
    who: "Cadets are new starters. They watch, ask questions and learn how a finance workplace runs.",
    work: "Bank cadetships and school-based traineeships",
    subjects: "Business, Maths",
    pathway: "Many people begin with Business and Maths at school, then a traineeship or a business certificate.",
    practise: [
      { icon: "watch", text: "Pick three companies you already know" },
      { icon: "reason", text: "Say in a few words why each one interests you" },
      { icon: "pulse", text: "Watch how their prices close on your Watchlist" },
    ],
    revisit: { to: "/watchlist" },
  },
  2: {
    who: "Tellers help customers with everyday money. They see how payments, savings and interest work.",
    work: "Banks and credit unions",
    subjects: "Business, Maths",
    pathway: "Usually on-the-job training. Some people add a financial services certificate.",
    practise: [
      { icon: "module", text: "Learn how the share market works in Module 1" },
      { icon: "module", text: "Learn about ETFs and spreading money in Module 2" },
      { icon: "reason", text: "Give a reason for each of your three picks" },
    ],
    revisit: { to: "/equityed", ...lesson(1) },
  },
  3: {
    who: "Bankers help people and businesses borrow, save and plan. They must explain risk clearly.",
    work: "Banks, lending and financial services",
    subjects: "Business, Economics, Maths",
    pathway: "Often a business, commerce or finance course after school, or working up from a teller role.",
    practise: [
      { icon: "thesis", text: "Write one thesis sentence: why this company?" },
      { icon: "order", text: "Place your first practice order, thesis first" },
      { icon: "module", text: "Finish Module 3, then Module 4" },
    ],
    revisit: { to: "/portfolio" },
  },
  4: {
    who: "Analysts study companies, prices and data. They work out what is worth investigating.",
    work: "Banks, super funds and research firms",
    subjects: "Maths, Economics, Business",
    pathway: "Often a university course in finance, economics, maths or data.",
    practise: [
      { icon: "radar", text: "Use ASX Radar, which opens on this floor" },
      { icon: "compare", text: "Compare two companies on your Watchlist" },
      { icon: "module", text: "Finish Module 5, then Module 6" },
    ],
    revisit: { to: "/equityed", ...lesson(5) },
  },
  5: {
    who: "Investors put money to work for the long term. They manage risk instead of chasing quick rises.",
    work: "Super funds and investment firms",
    subjects: "Economics, Maths, Business",
    pathway: "Often a finance, commerce or economics course, plus years of practice.",
    practise: [
      { icon: "spread", text: "Hold four or more investments" },
      { icon: "balance", text: "Build your ETFs to 40% and keep every company at 20% or less" },
      { icon: "module", text: "Finish Module 7, then Module 8" },
    ],
    revisit: { to: "/portfolio" },
  },
  6: {
    who: "Wealth Planners help families plan super, tax, goals and retirement. They think in decades, not days.",
    work: "Financial advice firms and super funds",
    subjects: "Business, Economics, Maths",
    pathway: "Advisers complete approved study and supervised training before they can give advice.",
    practise: [
      { icon: "review", text: "Review your portfolio each week and explain one price move" },
      { icon: "module", text: "Finish Module 9, then Module 10" },
      { icon: "defend", text: "Stay balanced for 10 closes, then defend your portfolio" },
    ],
    revisit: { to: "/portfolio" },
  },
  7: {
    who: "Portfolio Managers look after large pools of other people's money. They must be able to defend every decision.",
    work: "Funds management and super funds",
    subjects: "Maths, Economics, then Finance at university",
    pathway: "Usually a finance-related degree and many years as an analyst first.",
    practise: [
      { icon: "pulse", text: "Read the Pulse, then review your portfolio" },
      { icon: "review", text: "Keep explaining your decisions each week" },
      { icon: "class", text: "Join the class competition only if your teacher opens it" },
    ],
    revisit: { to: "/portfolio" },
  },
};

export const CADET_WELCOME =
  "Welcome to the Equity Tower! Everyone starts in the Lobby as a Junior Cadet, just like a first job. You climb seven floors by learning, practising with $10,000 of practice money and proving each step. No real money, no rush, no wrong first pick.";

export type BriefingRowState = "done" | "needed" | "past" | "ahead" | "sample";
export type BriefingRow = { key: string; label: string; state: BriefingRowState; note: string };

const STATE_WORD: Record<Exclude<BriefingRowState, "sample">, string> = {
  done: "Done",
  needed: "Still needed",
  past: "Not needed now",
  ahead: "Ahead of you",
};

/**
 * "To move up you prove": the XP and tasks done on this floor to reach the next one.
 * Only saved account evidence ticks a row; a floor the student kept without doing a task never claims it.
 */
export function briefingRows(floor: FloorId, status: TowerStatus, e: TowerEvidence): BriefingRow[] {
  const next = FLOORS[floor];
  if (!next) return [];
  const current = status.floor.id;
  const open: BriefingRowState = floor === current ? "needed" : floor < current ? "past" : "ahead";
  const row = (key: string, label: string, done: boolean, progress: string): BriefingRow => {
    if (e.source !== "account") return { key, label, state: "sample", note: progress };
    const state = done ? "done" : open;
    return { key, label, state, note: `${STATE_WORD[state]} · ${progress}` };
  };
  const xp = next.minXp.toLocaleString("en-AU");
  return [
    row("xp", `Earn ${xp} XP in total`, status.xp >= next.minXp, e.source === "account" ? `${status.xp.toLocaleString("en-AU")} of ${xp} XP` : "Sample preview — no task is ticked"),
    ...gateRows(next.id, e).map((g) => row(g.key, g.label, g.done, g.progress)),
  ];
}

export type BriefingAction =
  | { kind: "start"; label: string; step: TowerStep | null }
  | { kind: "locked"; label: string }
  | { kind: "revisit"; label: string; to: StepLink; module?: number }
  | { kind: "signin"; label: string };

/** The one button at the foot of a floor briefing: start the real next task, revisit, or locked. */
export function briefingAction(floor: FloorId, status: TowerStatus, e: TowerEvidence | null): BriefingAction {
  const current = status.floor.id;
  if (floor > current) return { kind: "locked", label: `Locked — finish ${FLOORS[floor - 2]!.name} first` };
  if (!e || e.source !== "account") return { kind: "signin", label: "Sign in to start this floor" };
  if (floor < current) return { kind: "revisit", label: "Revisit this floor's tasks", ...FLOOR_BRIEFINGS[floor].revisit };
  const step = nextStep(status.next?.id ?? null, e, status.xpToNext);
  return { kind: "start", label: step ? `Start: ${step.title}` : "Review my portfolio", step };
}

/** Floors above the student's own stay closed: tapping one only says what opens it. */
export function lockedFloorNote(floor: FloorId, status: TowerStatus): string {
  const target = FLOORS[floor - 1]!;
  const here = status.floor.name;
  return floor === status.floor.id + 1
    ? `${target.name} is closed for now. Finish every ${here} task and reach ${target.minXp.toLocaleString("en-AU")} XP to open it.`
    : `${target.name} is closed for now. Floors open one at a time, so finish your ${here} tasks first.`;
}

/** Presentation only: completing floor N means satisfying the existing entry rules for N+1. */
export function floorCompleted(floor: FloorId, status: TowerStatus, e: TowerEvidence | null): boolean {
  if (!e || e.source !== "account") return false;
  const next = FLOORS[floor];
  if (!next) return status.floor.id === 7;
  return floor < status.floor.id && e.xp >= next.minXp && GATES[next.id].every((g) =>
    g.met(e) || e.overrides?.some((o) => o.kind === "gate" && o.gateKey === g.key));
}
export const floorAccess = (floor: FloorId, status: TowerStatus) => ({ story: true, practice: floor <= status.floor.id });
export function rooftopProgress(status: TowerStatus, e: TowerEvidence | null) {
  const rows = e ? briefingRows(6, status, e) : [];
  return { rows, complete: e?.source === "account" && status.floor.id === 7 };
}

export function journeyEvidence(e: TowerEvidence | null, orders: { status: string; code: string; thesis: string }[], reflections: Record<string, string>) {
  const unavailable = "Historical evidence unavailable";
  const filled = orders.find((o) => o.status === "filled");
  const written = Object.entries(reflections).find(([k, v]) => /reason|watch/.test(k) && v !== "earned" && v.trim());
  return [
    written?.[1] ?? (e?.watchlist.length ? `Your Watchlist: ${e.watchlist.join(", ")}. Original reason unavailable.` : unavailable),
    e ? `${e.watchlistReasons} saved Watchlist reasons` : unavailable,
    filled ? `${filled.code}: ${filled.thesis || "Original thesis unavailable"}` : unavailable,
    e ? `${e.comparisons} company comparisons; Modules 5 and 6: ${[5, 6].filter((n) => e.awardKeys.includes(`lesson:${moduleAt(n)?.n ?? n}`)).length} passed` : unavailable,
    e?.holdings.length ? `${e.holdings.length} investments; ${Math.round(e.holdings.filter((h) => h.etf).reduce((v, h) => v + h.percent, 0))}% ETFs` : unavailable,
    e ? `${e.weeklyReviews} weekly reviews; ${e.balancedCloses} balanced closes` : unavailable,
    e?.defenseSubmitted ? "Portfolio defense submitted. Open Portfolio to review the full record." : unavailable,
  ];
}
