import { FLOORS, type Floor, type FloorId } from "./equity-tower";

export type FloorGuide = {
  welcome: string;
  description: string;
  /** Entry evidence, expressed as an achievement after the floor is reached. */
  proved: string;
  /** Forward work on this floor, pointing to the next floor's entry gates. */
  learn: string;
  /** Fallback only; signed-in Welcome and Can See use the real next unfinished gate. */
  first: string;
  minutes: number;
  next: string;
};

/** Plain-English teaching content: entry achievements are never presented as new work. */
export const FLOOR_GUIDE: Record<FloorId, FloorGuide> = {
  1: {
    welcome: "Welcome to the Lobby, Junior Cadet",
    description: "Build your first evidence from companies you know.",
    proved: "You joined Equitylabz.",
    learn: "Pick companies you know, add 3 to your Watchlist with reasons, and complete Module 1 and its check.",
    first: "Pick a company you know",
    minutes: 2,
    next: "Teller",
  },
  2: {
    welcome: "Teller builds careful money habits",
    description: "Learn core-satellite investing and compare before choosing.",
    proved: "You added 3 Watchlist companies with reasons and passed Module 1 and its check.",
    learn: "Learn core-satellite investing and ETFs in Module 2, compare 2 Watchlist companies, and write a thesis sentence.",
    first: "Finish Module 2 on core and satellite investing",
    minutes: 5,
    next: "Banker",
  },
  3: {
    welcome: "Banker learns to compare before choosing",
    description: "Connect a thesis to your first order and daily evidence.",
    proved: "You passed Module 2, compared 2 Watchlist companies and wrote a thesis sentence.",
    learn: "Place your first practice order with a thesis, complete Modules 3 and 4, and read the Pulse on 3 different days.",
    first: "Place your first practice order with a thesis",
    minutes: 5,
    next: "Analyst · ASX Radar opens",
  },
  4: {
    welcome: "Analyst reads evidence, not hype",
    description: "Turn Radar evidence into a diversified practice portfolio.",
    proved: "You placed your first practice order with a thesis, passed Modules 3 and 4, and read the Pulse on 3 different days.",
    learn: "Use ASX Radar, complete Modules 5 and 6, build 4+ holdings across 3+ sectors, keep every company at 20% or less, start a core ETF, and explain one price move.",
    first: "Hold 4 investments across 3 sectors",
    minutes: 5,
    next: "Investor",
  },
  5: {
    welcome: "Investor wants a portfolio, not a bet",
    description: "Strengthen the core and review the whole plan.",
    proved: "You built 4+ holdings across 3+ sectors, kept every company at 20% or less, started a core ETF, passed Modules 5 and 6, and explained one price move.",
    learn: "Reach 40%+ core ETF with the 20% cap met, complete Modules 7 and 8, and do 2 weekly reviews with thesis updates.",
    first: "Reach 40% core ETF while keeping the 20% cap",
    minutes: 5,
    next: "Wealth Planner",
  },
  6: {
    welcome: "Wealth Planner builds a routine",
    description: "Finish the course and sustain balanced habits.",
    proved: "You reached 40%+ core ETF with the 20% cap met, passed Modules 7 and 8, and completed 2 weekly reviews with thesis updates.",
    learn: "Complete Modules 9 and 10, hold the guardrails for 10 closes, and prepare your portfolio defense.",
    first: "Finish Modules 9 and 10",
    minutes: 10,
    next: "Portfolio Manager",
  },
  7: {
    welcome: "Portfolio Manager defends the whole plan",
    description: "Review like a mentor and defend your reasoning.",
    proved: "You passed Modules 9 and 10, held the guardrails for 10 closes, and submitted your Balanced Mastery defense.",
    learn: "Use Pulse-led review and mentor-level reflection. Join the competition only if your teacher enables it; classes are the default.",
    first: "Read the Pulse, review your Portfolio and write a mentor-level reflection",
    minutes: 20,
    next: "Continue at the Penthouse",
  },
};

/** Locked floors describe the achievement ahead without claiming the student already earned it. */
export function entryProofLabel(floor: FloorId, currentFloor: FloorId): string {
  return floor <= currentFloor ? "To reach this floor you proved…" : "To reach this floor, you will be able to say…";
}

export function floorWorkLabel(floor: FloorId, currentFloor: FloorId): string {
  if (floor < currentFloor) return "On this floor you learned/did…";
  return floor === currentFloor ? "On this floor you now learn/do…" : "On this floor you will learn/do…";
}

export function floorById(id: FloorId): Floor {
  return FLOORS[id - 1]!;
}
