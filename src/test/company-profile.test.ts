import { describe, expect, it } from "vitest";
import {
  isReferenceProfile,
  normaliseTicker,
  profileKeyStats,
  profileMetadata,
  type CompanyProfile,
} from "@/lib/company-profile";

function profile(overrides: Partial<CompanyProfile> = {}): CompanyProfile {
  return {
    ticker: "BHP",
    company_name: "BHP Group",
    is_etf: false,
    about_summary: "Global resources company.",
    main_activities: "Mining",
    sector_industry: "Materials",
    products_services: "Iron ore and copper",
    global_markets: "Global",
    headquarters: "Melbourne",
    est_employees: "—",
    risk_tier: "Not assessed",
    volatility_note: "Not assessed",
    key_risk_factors: "Commodity prices",
    diversification_role: "Single-company exposure",
    market_cap: "—",
    pe_ratio: "—",
    dividend_yield: "—",
    franking_pct: "—",
    price_to_book: "—",
    price_to_sales: "—",
    roe_pct: "—",
    book_to_market: "—",
    common_shares: "—",
    revenue_yoy: "—",
    eps_value: "—",
    asx_announcement_summary: "No ASX announcement summary has been supplied.",
    announcement_category: "Not supplied",
    announcement_date: "Not supplied",
    is_price_sensitive: false,
    news_summary: "No company news summary has been supplied.",
    news_sources_text: "Not supplied",
    updated_at: "2026-12-13T00:00:00.000Z",
    ...overrides,
  };
}

describe("company profile research", () => {
  it("normalises ticker lookup codes to uppercase", () => {
    expect(normaliseTicker("  bhp ")).toBe("BHP");
  });

  it("uses the six company metadata labels for stocks", () => {
    expect(profileMetadata(profile()).map(field => field.label)).toEqual([
      "Main Activities",
      "GICS Sector & Industry",
      "Products & Services",
      "Global Markets & Exports",
      "Headquarters",
      "Est. Employees",
    ]);
  });

  it("adapts all six metadata labels for ETFs", () => {
    const fields = profileMetadata(profile({ ticker: "VAS", is_etf: true, main_activities: "S&P/ASX 300 Index" }));
    expect(fields.map(field => field.label)).toEqual([
      "Index Tracked",
      "Asset Class",
      "Top Sector Weights",
      "Geographic Exposure",
      "Fund Manager",
      "Holdings Count",
    ]);
    expect(fields[0]?.value).toBe("S&P/ASX 300 Index");
  });

  it("keeps all nine financial indicators in the requested order", () => {
    expect(profileKeyStats(profile()).map(field => field.label)).toEqual([
      "Market Cap",
      "P/E Ratio",
      "Dividend Yield",
      "Franking %",
      "Price to Book",
      "Price to Sales",
      "Return on Equity",
      "Book to Market",
      "Common Shares",
    ]);
  });

  it("distinguishes an unavailable reference profile from synced source data", () => {
    expect(isReferenceProfile(profile())).toBe(true);
    expect(isReferenceProfile(profile({ market_cap: "$200B", announcement_date: "2026-12-12" }))).toBe(false);
  });
});

import { profileTickerSchema } from "@/lib/company-profile";

describe("profile ticker input", () => {
  it("accepts one ticker code and tidies its case", () => {
    expect(profileTickerSchema.parse(" min ")).toBe("MIN");
    expect(profileTickerSchema.parse("VAS.AX")).toBe("VAS.AX");
  });
  it("refuses patterns, lists and empty input", () => {
    for (const bad of ["", "%", "MIN,BHP", "MIN OR 1=1", "*", "TOOLONGCODE"])
      expect(profileTickerSchema.safeParse(bad).success).toBe(false);
  });
});
