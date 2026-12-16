import { MODULE_KITS } from "./module-kits";
import { MODULES } from "./modules";
import { LESSONS } from "./demo-lessons";
import { module01 } from "./decks/module-01";
import { module02 } from "./decks/module-02";
import { module03 } from "./decks/module-03";
import { module04 } from "./decks/module-04";
import { module05 } from "./decks/module-05";
import { module06 } from "./decks/module-06";
import { module07 } from "./decks/module-07";
import { module08 } from "./decks/module-08";
import { module09 } from "./decks/module-09";
import { module10 } from "./decks/module-10";
import { type DeckSlide, type LessonDeck } from "./decks/types";
export type { DeckSlide, LessonDeck } from "./decks/types";
export const DECK_ACTS = [
  "I · Hook & relevance",
  "II · Mechanics & evidence",
  "III · Risk & protection",
  "IV · Sandbox application",
  "V · Mastery & mission",
];
export function slideAct(index: number) {
  return index < 3 ? 0 : index < 7 ? 1 : index < 10 ? 2 : index < 12 ? 3 : 4;
}
const completeDecks: Record<number, LessonDeck> = {
  1: module01,
  2: module02,
  6: module03,
  5: module04,
  3: module05,
  7: module06,
  4: module07,
  8: module08,
  9: module09,
  10: module10,
};
export const LESSON_DECKS: Record<number, LessonDeck> = Object.fromEntries(
  MODULES.map((module) => {
    const complete = completeDecks[module.n];
    if (complete) return [module.n, complete];
    const kit = MODULE_KITS[module.n];
    if (!kit) throw new Error("Missing teaching kit");
    const quick = kit.assessment[0];
    if (!quick) throw new Error("Missing diagnostic");
    const short = (items: string[]) =>
      items.slice(0, 2).map((text) => text.split(/\s+/).slice(0, 20).join(" "));
    const slides: DeckSlide[] = [
      { title: module.title, points: short(kit.objectives) },
      {
        title: "Why this matters · expansion draft",
        points: [kit.activity.title, "Connect evidence to an Australian classroom decision."],
      },
      { title: "Plain-English concept", points: short(kit.slides[0]?.points ?? kit.objectives) },
      {
        title: "Visual mechanics · expansion draft",
        points: short(kit.slides[1]?.points ?? kit.objectives),
        visual: "ownership",
      },
      {
        title: "Case study 1 · expansion draft",
        points: short([kit.activity.steps[0] ?? kit.activity.title]),
      },
      {
        title: "Case study 2 · expansion draft",
        points: short(kit.slides[2]?.points ?? kit.objectives),
      },
      {
        title: "Quick check",
        points: ["Read the feedback and revisit the evidence."],
        question: quick,
      },
      { title: "The beginner trap", points: short(kit.misconceptions) },
      {
        title: "Consumer protection",
        points: [
          "Verify official disclosures. Regulation is not a guarantee against loss; this simulation is not ASIC-endorsed.",
        ],
      },
      {
        title: "Analyst dilemma",
        points: ["Challenge the reasoning before accepting a claim."],
        question: kit.assessment[4] ?? quick,
      },
      {
        title: "Inside Equitylabz",
        points: [
          module.mission,
          "Virtual orders require a thesis and fill at the latest closing price.",
        ],
      },
      {
        title: "Pause and reflect",
        points: ["Explain the evidence, identify uncertainty and name what you would review."],
        kind: "reflect",
      },
      { title: "Revision cheat sheet", points: short(kit.objectives) },
      {
        title: "Three-question mastery check",
        points: [
          "Pass at 2/3 for 100 XP once; best attempts count. Course mastery uses all ten modules. No university credential is issued.",
        ],
        kind: "mastery",
      },
      {
        title: "Coupled simulator mission",
        points: [module.mission],
        kind: "mission",
        mission: {
          to:
            module.n === 10
              ? "/competition"
              : module.n === 5 || module.n === 9
                ? "/radar"
                : "/portfolio",
          steps: [
            "Review the concept in its classroom context.",
            "Gather evidence and explain uncertainty.",
            "Discuss the outcome with your teacher.",
          ],
        },
      },
    ];
    return [
      module.n,
      { full: false, slides, mastery: LESSONS[module.n]?.questions ?? kit.assessment.slice(1, 4) },
    ];
  }),
);
