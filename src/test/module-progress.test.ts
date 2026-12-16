import { describe, expect, it } from "vitest";
import { initialDemo, recordScore } from "@/lib/demo-engine";
import { recordActivity } from "@/lib/decks/learning-activities";
import { moduleCompleted, moduleTasks } from "@/lib/module-progress";

describe("module tasks", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])("module %i has four separate tasks, none done at the start", (n) => {
    const tasks = moduleTasks(initialDemo(), n);
    expect(tasks.map((t) => t.key).sort()).toEqual(["dilemma", "quick", "quiz", "thesis"]);
    expect(new Set(tasks.map((t) => t.slide)).size).toBe(4);
    expect(tasks.every((t) => !t.done)).toBe(true);
  });
  it("ticks each task on its own", () => {
    const s = recordActivity(initialDemo(), 3, "quick");
    expect(moduleTasks(s, 3).filter((t) => t.done).map((t) => t.key)).toEqual(["quick"]);
    expect(moduleTasks(s, 7).some((t) => t.done)).toBe(false);
  });
  it("a module is completed only when its quiz is passed, and stays completed", () => {
    const failed = recordScore(initialDemo(), 3, 1);
    expect(moduleCompleted(failed, 3)).toBe(false);
    const passed = recordScore(failed, 3, 2);
    expect(moduleCompleted(passed, 3)).toBe(true);
    expect(moduleCompleted(recordScore(passed, 3, 0), 3)).toBe(true);
    expect(moduleCompleted(passed, 7)).toBe(false);
  });
});
