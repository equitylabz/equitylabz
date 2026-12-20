import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSchoolAccess } from "./school-access-middleware";
import { temporaryPasswordSchema } from "./teacherboard";

const student = { classId: z.uuid(), studentId: z.uuid() };

export const readClassOverview = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ classId: z.uuid() }))
  .handler(async ({ data, context }) => {
    const { classOverview } = await import("./teacherboard.server");
    return classOverview(context.supabase, context.userId, data.classId);
  });
export const readStudentPortfolio = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object(student))
  .handler(async ({ data, context }) => {
    const { studentPortfolio } = await import("./teacherboard.server");
    return studentPortfolio(context.supabase, context.userId, data.classId, data.studentId);
  });
export const resetStudentPassword = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ ...student, password: temporaryPasswordSchema }))
  .handler(async ({ data, context }) => {
    const server = await import("./teacherboard.server");
    return server.resetStudentPassword(context.supabase, context.userId, data);
  });
export const moveStudent = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ ...student, targetClassId: z.uuid() }))
  .handler(async ({ data, context }) => {
    const server = await import("./teacherboard.server");
    return server.moveStudent(context.supabase, context.userId, data);
  });
export const removeStudentFromClass = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object(student))
  .handler(async ({ data, context }) => {
    const server = await import("./teacherboard.server");
    return server.removeStudentFromClass(context.supabase, context.userId, data);
  });
