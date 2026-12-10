import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "@/components/app/DemoProvider";
export function usePortfolioHealthRecords() {
  const { workspaceId, ready, guest } = useDemo();
  return useQuery({
    queryKey: ["portfolio-health", workspaceId],
    enabled: ready && !guest,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("portfolio_health_reflections")
        .select("*")
        .eq("user_id", workspaceId)
        .order("close_date", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data ?? [];
    },
    refetchOnWindowFocus: "always",
  });
}
