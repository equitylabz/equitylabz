import { describe, expect, it } from "vitest";
import { certificateFor, classRank, evidenceCsv, scoreCard } from "@/lib/student-card";
import { roleViews } from "@/lib/role-views";
import type { StudentProgress } from "@/lib/teacherboard";

const parts = (total: number, diversification = 50) => ({ total, riskReturn: 40, diversification, mastery: 60 });
const student = (over: Partial<StudentProgress>): StudentProgress => ({ id: "a", handle: "Ada", floor: 3, floorName: "Banker", xp: 720, modulesPassed: 2, lastActive: null, mustChangePassword: false, portfolio: null, modules: [1, 2], completedOn: null, score: parts(55), theses: 3, defense: "none", ...over });

describe("Who may open each view tab", () => {
  it("leaves a student only the Student tab", () => expect(roleViews(["student"]).locked).toEqual(["teacher", "parent"]));
  it("keeps every tab open for a teacher and sends the Student tab to a student sign-in", () =>
    expect(roleViews(["teacher"])).toEqual({ locked: [], realTeacherboard: true, studentNeedsAccount: true }));
  it("lets a teacher who also has a student account use the Student tab", () => expect(roleViews(["teacher", "student"]).studentNeedsAccount).toBe(false));
  it("keeps every tab open for the administrator", () => expect(roleViews(["admin", "student"]).locked).toEqual([]));
});

describe("Class rank on the student card", () => {
  const cls = [{ id: "a", score: parts(55) }, { id: "b", score: parts(70) }, { id: "c", score: parts(55, 80) }, { id: "d", score: parts(55) }];
  it("ranks by Balanced Mastery score, highest first", () => expect(classRank(cls[1]!, cls)).toEqual({ place: 1, of: 4 }));
  it("breaks an equal score with higher diversification", () => expect(classRank(cls[2]!, cls)).toEqual({ place: 2, of: 4 }));
  it("gives fully equal students the same place", () => { expect(classRank(cls[0]!, cls)?.place).toBe(3); expect(classRank(cls[3]!, cls)?.place).toBe(3); });
  it("does not rank a student with no score yet", () => expect(classRank({ id: "z", score: parts(0) }, cls)).toBeNull());
});

describe("Completion certificate", () => {
  it("is earned only when all ten modules are passed", () => {
    expect(certificateFor(9, "2026-12-01T00:00:00Z")).toEqual({ earned: false, date: null });
    expect(certificateFor(10, "2026-12-01T00:00:00Z")).toEqual({ earned: true, date: "2026-12-01T00:00:00Z" });
  });
});

describe("Student card and evidence file", () => {
  const ada = student({});
  const card = scoreCard(ada, [ada, student({ id: "b", handle: "=Bo", score: parts(80) })]);
  it("shows XP, the modules passed and the class rank", () => {
    expect(card.xp).toBe(720);
    expect(card.modulesPassed).toBe(2);
    expect(card.modules).toHaveLength(10);
    expect(card.modules.filter((m) => m.passed).map((m) => m.n).sort()).toEqual([1, 2]);
    expect(card.rank).toEqual({ place: 2, of: 2 });
    expect(card.certificate.earned).toBe(false);
  });
  it("writes one row per student with XP, modules, rank and certificate", () => {
    const [header, row] = evidenceCsv({ name: "11 Economics", code: "ABC123" }, [card], "2026-12-20").split("\r\n");
    const columns = header!.split(",").map((c) => c.replaceAll('"', ""));
    const cells = row!.slice(1, -1).split('","');
    const at = (name: string) => cells[columns.indexOf(name)];
    expect(at("Handle")).toBe("Ada");
    expect(at("XP")).toBe("720");
    expect(at("Modules completed (of 10)")).toBe("2");
    expect(at("Class rank")).toBe("2");
    expect(at("Completion certificate")).toBe("Not yet earned");
    expect(at("Record")).toMatch(/recognition is unconfirmed/);
  });
  it("stops a handle being read as a spreadsheet formula", () => {
    const bo = scoreCard(student({ handle: "=Bo" }), []);
    expect(evidenceCsv({ name: "C", code: "X" }, [bo], "2026-12-20")).toContain(`"'=Bo"`);
  });
});
