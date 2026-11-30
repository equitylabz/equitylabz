import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Account = {
  userId: string;
  email: string;
  handle: string;
  xp: number;
  yearLevel: number | null;
  requestedRole: string;
  roles: string[];
  className: string | null;
  classCode: string | null;
};

export const accountQuery = queryOptions({
  queryKey: ["account"],
  queryFn: async (): Promise<Account> => {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) throw new Error("Not signed in");
    const user = userData.user;
    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("handle, xp, year_level, requested_role, class_id").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    let className: string | null = null;
    let classCode: string | null = null;
    if (profile?.class_id) {
      const { data: cls } = await supabase.from("classes").select("name, code").eq("id", profile.class_id).maybeSingle();
      className = cls?.name ?? null;
      classCode = cls?.code ?? null;
    }
    return {
      userId: user.id,
      email: user.email ?? "",
      handle: profile?.handle ?? "Learner",
      xp: profile?.xp ?? 0,
      yearLevel: profile?.year_level ?? null,
      requestedRole: profile?.requested_role ?? "student",
      roles: (roles ?? []).map((r) => r.role),
      className,
      classCode,
    };
  },
});

export function useAccount() {
  return useSuspenseQuery(accountQuery).data;
}
