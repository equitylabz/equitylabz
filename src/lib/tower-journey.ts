import { FLOORS, type Floor, type FloorId } from "./equity-tower";

export type FloorGuide = {
  welcome: string;
  description: string;
  learn: string;
  first: string;
  minutes: number;
  unlock: string;
};

/** Plain-English teaching content for the nine-step Get Started journey. */
export const FLOOR_GUIDE: Record<FloorId, FloorGuide> = {
  1: {
    welcome: "Welcome to the Lobby, Junior Cadet",
    description: "Start with companies you already know.",
    learn: "Learn what a company is, then build a Watchlist and explain why each company interests you.",
    first: "Pick one familiar company and write a short reason. You do not need to buy anything.",
    minutes: 2,
    unlock: "Watchlist, Equity Literacy and your $10,000 practice Portfolio",
  },
  2: {
    welcome: "Teller builds careful money habits",
    description: "Turn your first reasons into stronger evidence.",
    learn: "Practise giving clear reasons and finish the first money-and-investing lessons.",
    first: "Finish your Watchlist reasons, then complete Module 1 and its mastery check.",
    minutes: 5,
    unlock: "Company comparison and thesis practice",
  },
  3: {
    welcome: "Banker learns to compare before choosing",
    description: "Compare two companies instead of guessing.",
    learn: "Put companies side by side and write a thesis sentence that someone else can understand.",
    first: "Compare two Watchlist companies and explain one important difference.",
    minutes: 5,
    unlock: "Deeper price, volume and portfolio evidence",
  },
  4: {
    welcome: "Analyst reads evidence, not hype",
    description: "Connect a thesis to price and volume.",
    learn: "Use the Radar and Market Pulse to investigate moves without treating them as instructions to trade.",
    first: "Place a practice order with a thesis, then keep learning with Modules 3 and 4.",
    minutes: 5,
    unlock: "ASX Radar and evidence-led company inspection",
  },
  5: {
    welcome: "Investor wants a portfolio, not a bet",
    description: "Spread your practice money with care.",
    learn: "Build several holdings across sectors, begin a core ETF and keep each company within the 20% guardrail.",
    first: "Check your Portfolio guardrails and explain one price move in your own words.",
    minutes: 5,
    unlock: "Portfolio construction and diversification checks",
  },
  6: {
    welcome: "Wealth Planner builds a routine",
    description: "Review the plan, not just the latest price.",
    learn: "Work toward a 40% core ETF allocation and review each thesis regularly.",
    first: "Complete a weekly review with a thesis update for every holding.",
    minutes: 10,
    unlock: "Weekly reviews and long-term guardrail practice",
  },
  7: {
    welcome: "Portfolio Manager defends the whole plan",
    description: "Show that your decisions fit together.",
    learn: "Sustain balanced portfolio habits and defend your choices with evidence.",
    first: "Finish the final modules and prepare your Balanced Mastery defense.",
    minutes: 20,
    unlock: "Balanced Mastery defense; class competition only when a teacher enables it",
  },
};

export function floorById(id: FloorId): Floor {
  return FLOORS[id - 1]!;
}
