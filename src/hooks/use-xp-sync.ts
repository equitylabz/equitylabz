import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { accountQuery, type Account } from "@/hooks/use-account";
import { useDemo } from "@/components/app/DemoProvider";
import { diversificationHealth } from "@/lib/classroom-learning";
import { earnedXpKeys } from "@/lib/xp-awards";

/** Sends newly earned award keys to the account; the server validates and pays each once. */
export function useXpSync() {
  const { state, ready, guest } = useDemo();
  const queryClient = useQueryClient();
  const sent = useRef(new Set<string>());
  const keys = ready && !guest ? earnedXpKeys(state, diversificationHealth(state)) : [];
  const fresh = keys.filter((k) => !sent.current.has(k));
  const signature = fresh.join(",");
  useEffect(() => {
    if (!signature) return;
    const batch = signature.split(",");
    batch.forEach((k) => sent.current.add(k));
    void supabase.rpc("claim_xp", { _keys: batch }).then(({ data, error }) => {
      if (error) {
        batch.forEach((k) => sent.current.delete(k));
        return;
      }
      if (typeof data === "number")
        queryClient.setQueryData<Account>(accountQuery.queryKey, (old) => (old ? { ...old, xp: data } : old));
    });
  }, [signature, queryClient]);
}
