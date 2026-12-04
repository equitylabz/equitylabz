import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { coachIdentitySchema } from "./equity-coach";

export const getCoachIdentity = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("coach_preferences")
      .select("nickname,tone,goal,avatar,personality")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw error;
    return data ? coachIdentitySchema.parse(data) : null;
  });
export const saveCoachIdentity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(coachIdentitySchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("coach_preferences").upsert({
      user_id: context.userId,
      ...data,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    return data;
  });
