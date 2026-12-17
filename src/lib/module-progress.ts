import type { DemoState } from "./demo-engine";
import { ACTIVITY_XP, activityKey } from "./decks/learning-activities";
import { LESSON_DECKS } from "./lesson-decks";
import { MODULES } from "./modules";

export type ModuleTaskKey = "quick" | "dilemma" | "thesis" | "quiz";
export type ModuleTask = { key: ModuleTaskKey; label: string; xp: number; slide: number; done: boolean };

/** The four tasks inside a module, in deck order, with saved completion. The module is completed when its quiz is passed. */
export function moduleTasks(state: Pick<DemoState, "scores" | "reflections">, n: number): ModuleTask[] {
  const deck = LESSON_DECKS[n];
  if (!deck) return [];
  const earned = (a: "quick" | "dilemma" | "thesis") => state.reflections[activityKey(n, a)] === "earned";
  const at = (i: number) => (i < 0 ? 0 : i);
  const tasks: ModuleTask[] = deck.full
    ? [
        { key: "quick", label: "Quick check", xp: ACTIVITY_XP, slide: 6, done: earned("quick") },
        { key: "dilemma", label: "Dilemma", xp: ACTIVITY_XP, slide: at(deck.slides.findIndex((s, i) => !!s.question && i !== 6)), done: earned("dilemma") },
        { key: "thesis", label: "Guided thesis", xp: ACTIVITY_XP, slide: at(deck.slides.findIndex((s) => !!s.thesis)), done: earned("thesis") },
      ]
    : [];
  tasks.push({ key: "quiz", label: "Module quiz", xp: 100, slide: at(deck.slides.findIndex((s) => s.kind === "mastery")), done: moduleCompleted(state, n) });
  return tasks.sort((a, b) => a.slide - b.slide);
}

export function moduleCompleted(state: Pick<DemoState, "scores">, n: number) {
  return (state.scores[String(n)] ?? 0) >= 2;
}

/** Course number a student sees for a permanent module identity. */
export function modulePosition(n: number) {
  return MODULES.find((m) => m.n === n)?.position ?? n;
}
