import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { coachInput, tutorReply } from "./simulation-coach";

/** Kept for compatibility with existing clients; replies are deterministic and never call AI. */
export const askSimulationCoach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(coachInput)
  .handler(async ({ data }) => ({
    text: tutorReply(data),
    source: "Rule-based classroom coach",
  }));
