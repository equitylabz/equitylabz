import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { defenseInputSchema, defenseRecordSchema } from "./competition-defense";

export const readOwnDefense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("portfolio_defenses").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? defenseRecordSchema.parse(data) : null;
  });
export const submitDefense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => defenseInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: saved, error } = await context.supabase.rpc("submit_portfolio_defense", { _body: data.body, _evidence: data.evidence, _strategy: data.strategy });
    if (error) throw new Error(error.message);
    return defenseRecordSchema.parse(saved);
  });
export const readClassDefenses = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: teacher, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "teacher" });
    if (roleError || !teacher) throw new Error("Approved teacher access required.");
    const { data: classes, error: classError } = await context.supabase.from("classes").select("id,name").eq("teacher_id", context.userId).order("created_at", { ascending: false }).limit(100);
    if (classError) throw new Error(classError.message);
    if (!classes?.length) return [];
    const { data, error } = await context.supabase.from("portfolio_defenses").select("*").in("class_id", classes.map((c) => c.id)).order("submitted_at", { ascending: false }).limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({ ...defenseRecordSchema.parse(row), className: classes.find((c) => c.id === row.class_id)?.name ?? "Class", handle: `Learner_${row.user_id.slice(0, 8)}` }));
  });
export const endorseDefense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ student: z.string().uuid(), endorsed: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("endorse_portfolio_defense", { _student: data.student, _endorsed: data.endorsed });
    if (error) throw new Error(error.message);
    return { saved: true };
  });