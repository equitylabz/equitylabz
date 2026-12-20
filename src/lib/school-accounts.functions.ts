import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireSchoolAccess } from "./school-access-middleware";
import { teacherRequestSchema, studentAccountSchema, passwordChangeSchema, recoveryPasswordSchema } from "./school-accounts";

export const requestTeacherAccess = createServerFn({ method: "POST" })
  .inputValidator(teacherRequestSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("teacher_access_requests").upsert({ email: data.email, handle: data.handle, school_name: data.schoolName }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw new Error("Your request could not be saved. Please try again.");
    return { received: true };
  });
export const readTeacherRequests = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ page: z.number().int().min(0), status: z.enum(["pending", "approved", "history"]) }))
  .handler(async ({ data, context }) => {
    const { checkSchoolRole } = await import("./school-accounts.server");
    await checkSchoolRole(context.supabase, context.userId, "admin");
    let q = context.supabase.from("teacher_access_requests").select("*", { count: "exact" });
    q = data.status === "history" ? q.neq("status", "pending") : data.status === "pending" ? q.in("status", ["pending", "provisioning"]) : q.eq("status", data.status);
    const { data: requests, count, error } = await q.order("created_at", { ascending: false }).order("id").range(data.page * 20, data.page * 20 + 19);
    if (error) throw new Error("Teacher requests are unavailable.");
    return { requests: requests ?? [], count: count ?? 0 };
  });
export const reviewTeacherRequest = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ id: z.uuid(), approve: z.boolean(), retry: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const { reviewRequest } = await import("./school-accounts.server");
    return reviewRequest(context.supabase, context.userId, data);
  });
export const createStudentAccount = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(studentAccountSchema)
  .handler(async ({ data, context }) => {
    const { provisionStudent } = await import("./school-accounts.server");
    return provisionStudent(context.supabase, context.userId, data);
  });
export const readClassRoster = createServerFn({ method: "POST" })
  .middleware([requireSchoolAccess])
  .inputValidator(z.object({ classId: z.uuid(), page: z.number().int().min(0) }))
  .handler(async ({ data, context }) => {
    const { classRoster } = await import("./school-accounts.server");
    return classRoster(context.supabase, context.userId, data.classId, data.page);
  });
export const changeTemporaryPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(passwordChangeSchema)
  .handler(async ({ data, context }) => {
    const { changeSchoolPassword } = await import("./school-accounts.server");
    return changeSchoolPassword(context.supabase, context.userId, data);
  });
export const recoverSchoolPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(recoveryPasswordSchema)
  .handler(async ({ data, context }) => {
    // Cloud Auth enforces current-password requirements except for a valid recovery session.
    const { error } = await context.supabase.auth.updateUser({ password: data.password });
    if (error) throw new Error("Open a valid password-reset or account-setup email and try again.");
    const { finishPasswordChange } = await import("./school-accounts.server");
    await finishPasswordChange(context.userId);
    return { saved: true };
  });
