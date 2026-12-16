import type { FloorId } from "./equity-tower";

/** One sentence pair per floor: "You proved X. Now you do Y." Y is the work that earns the next floor. */
export type FloorGuide = { proved: string; now: string };

export const FLOOR_GUIDE: Record<FloorId, FloorGuide> = {
  1: {
    proved: "You joined Equitylabz. Everyone starts in the Lobby.",
    now: "Add three companies you know to your Watchlist.",
  },
  2: {
    proved: "You added three companies you know to your Watchlist.",
    now: "Finish Module 1, then Module 2, each with its quiz, and give a reason for each pick.",
  },
  3: {
    proved: "You passed Modules 1 and 2 and gave a reason for each pick.",
    now: "Write a thesis sentence, place your first practice order, and finish Module 3, then Module 4.",
  },
  4: {
    proved: "You wrote a thesis, placed your first practice order and passed Modules 3 and 4.",
    now: "ASX Radar is open. Compare two companies, explore the sector tiles, and finish Module 5, then Module 6.",
  },
  5: {
    proved: "You compared two companies and passed Modules 5 and 6.",
    now: "Hold four or more investments, build your core ETF to 40%, keep every company at 20% or less, and finish Module 7, then Module 8.",
  },
  6: {
    proved: "You built a balanced portfolio and passed Modules 7 and 8.",
    now: "Review your portfolio each week, explain a price move, finish Module 9, then Module 10, stay balanced for 10 closes, and defend your portfolio.",
  },
  7: {
    proved: "You finished all ten modules, stayed balanced and defended your portfolio.",
    now: "Read the Pulse first, then check today in your portfolio. Join the class competition only if your teacher opens it.",
  },
};

/** Sentence openers for a floor the student has passed, is on, or has not reached. */
export function floorSentence(floor: FloorId, currentFloor: FloorId): { proved: string; now: string } {
  if (floor < currentFloor) return { proved: "To get here you proved:", now: "On this floor you did:" };
  if (floor === currentFloor) return { proved: "You proved:", now: "Now you:" };
  return { proved: "To get here you will prove:", now: "On this floor you will:" };
}
