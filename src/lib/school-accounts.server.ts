import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { z } from "zod";
import { studentAccountSchema, passwordChangeSchema, requireOwnedClass } from "./school-accounts";

type Client = SupabaseClient<Database>;
export async function checkSchoolRole(client: Client, userId: string, role: "teacher" | "admin") {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: role });
  if (error || !data) throw new Error(role === "admin" ? "Administrator access required." : "Approved teacher access required.");
}
export async function ownedClass(client: Client, userId: string, classId: string) {
  await checkSchoolRole(client, userId, "teacher");
  const { data, error } = await client.from("classes").select("teacher_id").eq("id", classId).maybeSingle();
  if (error) throw new Error("Your class is unavailable.");
  requireOwnedClass(userId, data?.teacher_id ?? null);
}
export async function provisionStudent(client: Client, userId: string, input: z.infer<typeof studentAccountSchema>) {
  await ownedClass(client, userId, input.classId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: input.email, password: input.password, email_confirm: true,
    user_metadata: { handle: input.handle }, app_metadata: { provisioning_role: "student", class_id: input.classId },
  });
  // createUser never updates an existing account. Do not resolve an email to reset or reassign it.
  if (error?.code === "weak_password") throw new Error("That temporary password is too easy to guess. Choose a less common one.");
  if (error || !data.user) throw new Error("Account could not be created. Check the email and password; an existing account cannot be overwritten.");
  // Cloud Auth may persist app metadata after its initial INSERT trigger.
  // Complete provisioning explicitly while the new account has no classroom access.
  const { error: profileError } = await supabaseAdmin.from("profiles").update({ class_id: input.classId, must_change_password: true, requested_role: "student" }).eq("id", data.user.id);
  if (profileError) throw new Error("Account created but classroom assignment failed. Ask the administrator to review it.");
  const { error: roleError } = await supabaseAdmin.from("user_roles").upsert({ user_id: data.user.id, role: "student" }, { onConflict: "user_id,role" });
  if (roleError) throw new Error("Account created but student access could not be assigned. Ask the administrator to review it.");
  return { created: true, handle: input.handle };
}
export async function classRoster(client: Client, userId: string, classId: string, page: number) {
  await ownedClass(client, userId, classId);
  const { data, error, count } = await client.from("profiles").select("id,handle,must_change_password", { count: "exact" }).eq("class_id", classId).order("handle").order("id").range(page * 20, page * 20 + 19);
  if (error) throw new Error("Class roster unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const students = await Promise.all((data ?? []).map(async (p) => {
    const { data: account, error: accountError } = await supabaseAdmin.auth.admin.getUserById(p.id);
    if (accountError) throw new Error("Student account details are temporarily unavailable.");
    return { ...p, email: account.user?.email ?? "" };
  }));
  return { students, count: count ?? 0 };
}
export async function reviewRequest(client: Client, userId: string, input: { id: string; approve: boolean; retry?: boolean | undefined }) {
  await checkSchoolRole(client, userId, "admin");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (input.retry) {
    const { data: claimed, error } = await supabaseAdmin.from("teacher_access_requests").update({ setup_status: "sending" }).eq("id", input.id).eq("status", "approved").eq("setup_status", "failed").select("*").maybeSingle();
    if (error || !claimed) throw new Error("This setup cannot be retried right now.");
    const { error: emailError } = await supabaseAdmin.auth.resetPasswordForEmail(claimed.email, { redirectTo: "https://app.equitylabz.com.au/reset-password" });
    await supabaseAdmin.from("teacher_access_requests").update({ setup_status: emailError ? "failed" : "sent" }).eq("id", claimed.id);
    return { decided: true, emailSent: !emailError };
  }
  const { data: claimed, error } = await client.rpc("decide_teacher_request", { _request: input.id, _approve: input.approve });
  if (error) throw new Error("The request could not be reviewed.");
  if (!claimed) return { decided: false, emailSent: false };
  if (!input.approve) return { decided: true, emailSent: false };
  const { data: request, error: readError } = await supabaseAdmin.from("teacher_access_requests").select("*").eq("id", input.id).single();
  if (readError) throw new Error("The request is temporarily unavailable.");
  let target = request.user_id;
  let emailSent = false;
  try {
    if (!target) {
      const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: request.email, password: crypto.randomUUID() + crypto.randomUUID(), email_confirm: true,
        user_metadata: { handle: request.handle }, app_metadata: { provisioning_role: "teacher" },
      });
      if (createError || !created.user) throw new Error("Account setup could not be created. Existing accounts will not be overwritten.");
      target = created.user.id;
    } else {
      const { data: roleRows, error: roleError } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", target);
      if (roleError || roleRows?.some((r) => r.role !== "teacher")) throw new Error("Existing learner or administrator accounts cannot be converted.");
    }
    const { error: targetError } = await supabaseAdmin.from("teacher_access_requests").update({ user_id: target }).eq("id", request.id);
    if (targetError) throw new Error("Account setup could not be linked.");
    const { error: grantError } = await client.rpc("grant_teacher_role", { _user_id: target });
    if (grantError) throw new Error("Teacher access could not be granted.");
    if (!emailSent) {
      const { error: sendError } = await supabaseAdmin.auth.resetPasswordForEmail(request.email, { redirectTo: "https://app.equitylabz.com.au/reset-password" });
      emailSent = !sendError;
    }
    const { error: savedError } = await supabaseAdmin.from("teacher_access_requests").update({ status: "approved", setup_status: emailSent ? "sent" : "failed" }).eq("id", request.id);
    if (savedError) throw new Error("The approval could not be recorded.");
    return { decided: true, emailSent };
  } catch (e) {
    await supabaseAdmin.from("teacher_access_requests").update({ status: "pending", setup_status: "failed", ...(target ? { user_id: target } : {}) }).eq("id", request.id);
    throw new Error(e instanceof Error ? e.message : "Account setup failed. Review the request and try again.");
  }
}
export async function finishPasswordChange(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("profiles").update({ must_change_password: false }).eq("id", userId);
  if (error) throw new Error("Your password changed, but setup could not finish. Sign in with your new password and retry setup.");
}
export async function changeSchoolPassword(client: Client, userId: string, input: z.infer<typeof passwordChangeSchema>) {
  const { data: account, error: accountError } = await client.auth.getUser();
  if (accountError || !account.user?.email || account.user.id !== userId) throw new Error("Please sign in again.");
  const { data: verified, error: verifyError } = await client.auth.signInWithPassword({ email: account.user.email, password: input.currentPassword });
  if (verifyError || !verified.session) throw new Error("The current password is incorrect.");
  const { error } = await client.auth.updateUser({ password: input.password, current_password: input.currentPassword });
  if (error) throw new Error("Your password could not be changed. Check the password requirements and try again.");
  await finishPasswordChange(userId);
  return { saved: true, session: { access_token: verified.session.access_token, refresh_token: verified.session.refresh_token } };
}
