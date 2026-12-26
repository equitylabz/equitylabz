/** Landing test page (/landing-test): sample floors and the small rules its try-this cards use. Separate from the live Equity Tower. */
export type LandingFloor = { n: number; label: string; name: string; xp: number; id: string; announce: string };

export const LANDING_FLOORS: readonly LandingFloor[] = [
  { n: 0, label: "G", name: "Ground", xp: 0, id: "ground", announce: "Ground — The Classroom" },
  { n: 1, label: "F1", name: "Cadet", xp: 0, id: "f1", announce: "Floor 1 — Junior Cadet" },
  { n: 2, label: "F2", name: "Teller", xp: 150, id: "f2", announce: "Floor 2 — Teller" },
  { n: 3, label: "F3", name: "Banker", xp: 350, id: "f3", announce: "Floor 3 — Banker" },
  { n: 4, label: "F4", name: "Analyst", xp: 650, id: "f4", announce: "Floor 4 — Analyst" },
  { n: 5, label: "F5", name: "Investor", xp: 1000, id: "f5", announce: "Floor 5 — Investor" },
  { n: 6, label: "F6", name: "Planner", xp: 1400, id: "f6", announce: "Floor 6 — Wealth Planner" },
  { n: 7, label: "F7", name: "Penthouse", xp: 1850, id: "f7", announce: "Floor 7 — Portfolio Manager" },
];
export const STAMP_TOTAL = LANDING_FLOORS.length;

/** Future value of a fixed weekly amount at a fixed assumed yearly rate, compounded weekly. Illustration only. */
export function compoundWeekly(years: number, weekly = 20, annualRate = 0.05): number {
  const r = annualRate / 52;
  const n = years * 52;
  return Math.round(weekly * ((Math.pow(1 + r, n) - 1) / r));
}

export const POSITION_LIMIT = 20;
export const insideGuardrail = (percent: number) => percent <= POSITION_LIMIT;

export const THESES = [
  { text: "Demand for its product is growing, and the price has not caught up.", hype: false },
  { text: "It pays steady dividends and the balance sheet is strong.", hype: false },
  { text: "Everyone is talking about it, so it must go up.", hype: true },
] as const;

/** Banker floor: a stamp needs an evidence-based thesis and a position inside the guardrail. */
export function bankerVerdict(thesisIndex: number | null, percent: number): "pending" | "hype" | "pass" {
  const thesis = thesisIndex === null ? undefined : THESES[thesisIndex];
  if (!thesis || !insideGuardrail(percent)) return "pending";
  return thesis.hype ? "hype" : "pass";
}

/** The penthouse stamp is earned by arriving with at least four other stamps. */
export const penthouseEarned = (stampsHeld: number) => stampsHeld >= 4;
