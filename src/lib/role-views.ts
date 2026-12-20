export type RoleView = "student" | "teacher" | "parent";

/**
 * Which view tabs an account may open. Students get the Student tab only; teachers and
 * administrators keep all three, and a teacher with no student account is asked to sign in as one.
 */
export function roleViews(roles: readonly string[]) {
  const teacher = roles.includes("teacher");
  const staff = teacher || roles.includes("admin");
  return {
    locked: (staff ? [] : ["teacher", "parent"]) as RoleView[],
    /** The Teacherboard tab opens the real Teacherboard page rather than the sample. */
    realTeacherboard: teacher,
    /** The Student tab asks this account to sign in with a student account. */
    studentNeedsAccount: teacher && !roles.includes("student"),
  };
}
