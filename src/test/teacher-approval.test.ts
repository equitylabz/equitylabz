import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Teacher access must never be self-service: the only path to the teacher role is an
// admin-run approval, and the Teacherboard menu belongs to approved teachers alone.
const migration = readFileSync("drizzle/migrations/0011_approve_teacher_role.sql", "utf8");
const nav = readFileSync("src/lib/nav.ts", "utf8");
const shell = readFileSync("src/components/app/AppShell.tsx", "utf8");

describe("Teacher approval", () => {
  it("grants teacher access only when the caller is an approved admin", () => {
    expect(migration).toContain("public.grant_teacher_role");
    expect(migration).toContain("has_role(auth.uid(), 'admin')");
    expect(migration).toContain("raise exception 'Only an approved admin can approve teacher access'");
    expect(migration).toContain("insert into public.user_roles (user_id, role) values (_user_id, 'teacher')");
    expect(migration).toContain("delete from public.user_roles where user_id = _user_id and role = 'student'");
  });

  it("keeps the approval action away from anonymous callers", () => {
    expect(migration).toContain("revoke execute on function public.grant_teacher_role(uuid) from public, anon");
    expect(migration).toContain("grant execute on function public.grant_teacher_role(uuid) to authenticated, service_role");
  });

  it("shows the Teacherboard only to approved teachers", () => {
    expect(nav).toContain('label: "Teacherboard"');
    expect(shell).toContain('item.label !== "Teacherboard" || account.roles.includes("teacher")');
  });
});
