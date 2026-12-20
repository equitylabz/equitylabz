import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { closeHoldings, headline, moduleResults, modulesPassed, nudgeReason, sortStudents, teacherboardTab, type StudentProgress } from "@/lib/teacherboard";

const { updateUserById, updateProfile, roles } = vi.hoisted(() => ({ updateUserById: vi.fn(), updateProfile: vi.fn(), roles: { list: [{ role: "student" }] } }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: { admin: { updateUserById } },
    from: (table: string) => table === "user_roles"
      ? { select: () => ({ eq: async () => ({ data: roles.list, error: null }) }) }
      : { update: (values: unknown) => ({ eq: (_: string, id: string) => updateProfile(values, id) }) },
  },
}));
import { moveStudent, removeStudentFromClass, resetStudentPassword } from "@/lib/teacherboard.server";

const now = new Date("2026-12-20T07:00:00Z");
const student = (over: Partial<StudentProgress>): StudentProgress => ({ id: "a", handle: "Ada", floor: 2, floorName: "Teller", xp: 100, modulesPassed: 1, lastActive: "2026-12-19T00:00:00Z", mustChangePassword: false, portfolio: null, modules: [], completedOn: null, score: { total: 0, riskReturn: 0, diversification: 0, mastery: 0 }, theses: 0, defense: "none", ...over });

describe("Needs a nudge", () => {
  it("leaves a student active in the last week alone", () => expect(nudgeReason(student({}), now)).toBeNull());
  it("flags a student after 7 days with no activity", () => expect(nudgeReason(student({ lastActive: "2026-12-13T06:00:00Z" }), now)).toBe("No activity for 7 days"));
  it("does not flag at 6 days", () => expect(nudgeReason(student({ lastActive: "2026-12-14T08:00:00Z" }), now)).toBeNull());
  it("flags a student who has not set their own password", () => expect(nudgeReason(student({ mustChangePassword: true }), now)).toMatch(/password/));
  it("flags a student with no activity at all", () => expect(nudgeReason(student({ lastActive: null }), now)).toMatch(/No activity recorded/));
});

describe("Headline numbers and order", () => {
  const list = [student({}), student({ id: "b", handle: "Bo", xp: 301, floor: 4, lastActive: null }), student({ id: "c", handle: "Cy", xp: 200, floor: 3, lastActive: "2026-12-01T00:00:00Z" })];
  it("counts students, average XP, nudges and defenses to review", () => expect(headline(list, 2, now)).toEqual({ students: 3, averageXp: 200, nudges: 2, toReview: 2 }));
  it("gives an empty class zeros", () => expect(headline([], 0, now)).toEqual({ students: 0, averageXp: 0, nudges: 0, toReview: 0 }));
  it("sorts by floor and XP highest first, and quietest first for activity", () => {
    expect(sortStudents(list, "floor").map((s) => s.handle)).toEqual(["Bo", "Cy", "Ada"]);
    expect(sortStudents(list, "xp").map((s) => s.handle)).toEqual(["Bo", "Cy", "Ada"]);
    expect(sortStudents(list, "active").map((s) => s.handle)).toEqual(["Bo", "Cy", "Ada"]);
    expect(sortStudents(list, "handle").map((s) => s.handle)).toEqual(["Ada", "Bo", "Cy"]);
  });
  it("falls back to the Class section for an unknown tab", () => { expect(teacherboardTab("nope")).toBe("class"); expect(teacherboardTab("lessons")).toBe("lessons"); });
});

describe("Lesson results", () => {
  const keys = [["lesson:1", "activity:v2:1:quick", "lesson:6"], ["lesson:1", "activity:v2:1:thesis"]];
  it("counts passes and tasks per module in course order", () => {
    const results = moduleResults(keys);
    expect(results.map((m) => m.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(results[0]).toMatchObject({ n: 1, passed: 2, quick: 1, dilemma: 0, thesis: 1 });
    expect(results[2]).toMatchObject({ n: 6, position: 3, passed: 1 });
  });
  it("counts each student's passed modules", () => expect(modulesPassed(keys[0] ?? [])).toBe(2));
});

describe("Holdings at the recorded close", () => {
  it("values only tickers priced at that close and totals the ETF share", () => {
    const { rows, etfPercent } = closeHoldings({ VAS: 40, CBA: 10, ZZZ: 5, OLD: 0 }, { VAS: { price: 100 }, CBA: { price: 150 } }, 10_000);
    expect(rows.map((r) => r.code)).toEqual(["VAS", "CBA", "ZZZ"]);
    expect(etfPercent).toBe(40);
    expect(rows[1]).toMatchObject({ value: 1500, weight: 15, etf: false });
    expect(rows[2]).toMatchObject({ price: null, value: null, weight: null });
  });
});

const ids = { mine: "11111111-1111-4111-8111-111111111111", other: "22222222-2222-4222-8222-222222222222", student: "33333333-3333-4333-8333-333333333333" };
function client({ teacher = true, inClass = true } = {}) {
  return {
    rpc: vi.fn().mockResolvedValue({ data: teacher, error: null }),
    from: (table: string) => {
      let classId = "";
      const chain = {
        select: () => chain,
        eq: (column: string, value: string) => { if (table === "classes" && column === "id") classId = value; return chain; },
        maybeSingle: async () => table === "classes"
          ? { data: { teacher_id: classId === ids.mine ? "teacher" : "someone-else" }, error: null }
          : { data: inClass ? { id: ids.student, handle: "Ada" } : null, error: null },
      };
      return chain;
    },
  } as unknown as SupabaseClient<Database>;
}
const reset = { classId: ids.mine, studentId: ids.student, password: "Temporary-456" };

describe("Teacher account tools", () => {
  beforeEach(() => { vi.clearAllMocks(); roles.list = [{ role: "student" }]; updateUserById.mockResolvedValue({ error: null }); updateProfile.mockResolvedValue({ error: null }); });
  it("resets the password and requires a change at next sign-in", async () => {
    await expect(resetStudentPassword(client(), "teacher", reset)).resolves.toEqual({ handle: "Ada" });
    expect(updateUserById).toHaveBeenCalledWith(ids.student, { password: reset.password });
    expect(updateProfile).toHaveBeenCalledWith({ must_change_password: true }, ids.student);
  });
  it("refuses a caller who is not an approved teacher", async () => { await expect(resetStudentPassword(client({ teacher: false }), "teacher", reset)).rejects.toThrow("Approved teacher"); expect(updateUserById).not.toHaveBeenCalled(); });
  it("refuses another teacher's class", async () => { await expect(resetStudentPassword(client(), "teacher", { ...reset, classId: ids.other })).rejects.toThrow("own classes"); expect(updateUserById).not.toHaveBeenCalled(); });
  it("refuses a student who is not in the class", async () => { await expect(resetStudentPassword(client({ inClass: false }), "teacher", reset)).rejects.toThrow("not in your class"); expect(updateUserById).not.toHaveBeenCalled(); });
  it("never resets a teacher or administrator account", async () => {
    roles.list = [{ role: "student" }, { role: "admin" }];
    await expect(resetStudentPassword(client(), "teacher", reset)).rejects.toThrow("Only student accounts");
    expect(updateUserById).not.toHaveBeenCalled();
  });
  it("refuses a move into a class the teacher does not own", async () => { await expect(moveStudent(client(), "teacher", { classId: ids.mine, studentId: ids.student, targetClassId: ids.other })).rejects.toThrow("own classes"); expect(updateProfile).not.toHaveBeenCalled(); });
  it("removes a student from the class without touching the account", async () => {
    await removeStudentFromClass(client(), "teacher", { classId: ids.mine, studentId: ids.student });
    expect(updateProfile).toHaveBeenCalledWith({ class_id: null }, ids.student);
    expect(updateUserById).not.toHaveBeenCalled();
  });
});
