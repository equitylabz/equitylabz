import type { CompanyProfile } from "./company-profile";

// Company reference rows have no browser-readable access rule; this is the only read path.
export async function fetchCompanyProfile(ticker: string): Promise<CompanyProfile | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("company_profiles")
    .select("*")
    .eq("ticker", ticker)
    .maybeSingle();
  if (error) {
    console.error(`Company profile read failed for ${ticker}: ${error.message}`);
    throw new Error("The company profile could not be loaded.");
  }
  return data;
}
