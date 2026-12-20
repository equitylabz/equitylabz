import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

export type CompanyProfile = Database["public"]["Tables"]["company_profiles"]["Row"];
export type ProfileField = { label: string; value: string };

export function normaliseTicker(ticker: string) {
  return ticker.trim().toUpperCase();
}

/** One ticker code only: the profile read never accepts a pattern or a list. */
export const profileTickerSchema = z
  .string()
  .transform(normaliseTicker)
  .pipe(z.string().regex(/^[A-Z0-9]{1,6}(\.[A-Z]{1,3})?$/));

export function profileMetadata(profile: CompanyProfile): ProfileField[] {
  if (profile.is_etf) {
    return [
      { label: "Index Tracked", value: profile.main_activities },
      { label: "Asset Class", value: profile.sector_industry },
      { label: "Top Sector Weights", value: profile.products_services },
      { label: "Geographic Exposure", value: profile.global_markets },
      { label: "Fund Manager", value: profile.headquarters },
      { label: "Holdings Count", value: profile.est_employees },
    ];
  }
  return [
    { label: "Main Activities", value: profile.main_activities },
    { label: "GICS Sector & Industry", value: profile.sector_industry },
    { label: "Products & Services", value: profile.products_services },
    { label: "Global Markets & Exports", value: profile.global_markets },
    { label: "Headquarters", value: profile.headquarters },
    { label: "Est. Employees", value: profile.est_employees },
  ];
}

export function profileKeyStats(profile: CompanyProfile): ProfileField[] {
  return [
    { label: "Market Cap", value: profile.market_cap },
    { label: "P/E Ratio", value: profile.pe_ratio },
    { label: "Dividend Yield", value: profile.dividend_yield },
    { label: "Franking %", value: profile.franking_pct },
    { label: "Price to Book", value: profile.price_to_book },
    { label: "Price to Sales", value: profile.price_to_sales },
    { label: "Return on Equity", value: profile.roe_pct },
    { label: "Book to Market", value: profile.book_to_market },
    { label: "Common Shares", value: profile.common_shares },
  ];
}

export function isReferenceProfile(profile: CompanyProfile) {
  return profile.market_cap === "—"
    && profile.news_sources_text === "Not supplied"
    && profile.announcement_date === "Not supplied";
}

export function formatProfileSync(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-AU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Australia/Sydney",
  }).format(date);
}
