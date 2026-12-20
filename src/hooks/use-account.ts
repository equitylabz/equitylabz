import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export class AccountSessionError extends Error {
  constructor() {
    super("Your session has ended. Please sign in again.");
    this.name = "AccountSessionError";
  }
}

export type Account = {
  userId: string;
  email: string;
  handle: string;
  xp: number;
  yearLevel: number | null;
  requestedRole: string;
  roles: string[];
  mustChangePassword?: boolean;
  className: string | null;
  classCode: string | null;
};

export const accountQuery = queryOptions({
  queryKey: ["account"],
  retry: (failureCount, error) => !(error instanceof AccountSessionError) && failureCount < 2,
  queryFn: async (): Promise<Account> => {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    // A failed connection does not mean the user's authenticated session ended.
    if (userError) {
      if (isAuthSessionMissingError(userError) || userError.status === 401 || userError.status === 403) {
        throw new AccountSessionError();
      }
      throw userError;
    }
    if (!userData.user) throw new AccountSessionError();
    const user = userData.user;
    const [{ data: profile, error: profileError }, { data: roles, error: rolesError }] = await Promise.all([
      supabase.from("profiles").select("handle, xp, year_level, requested_role, class_id, must_change_password").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    if (profileError) throw profileError;
    if (rolesError) throw rolesError;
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
      mustChangePassword: profile?.must_change_password ?? false,
      roles: (roles ?? []).map((r) => r.role),
      className,
      classCode,
    };
  },
});

export function useAccount() {
  return useSuspenseQuery(accountQuery).data;
}
