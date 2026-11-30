export type Module = { n: number; title: string; mission: string };

/** The 10 EquityED modules, final titles as set by the course author. */
export const MODULES: Module[] = [
  { n: 1, title: "How the ASX & Capital Markets Work", mission: "Add 3 ASX 100 stocks to your Watchlist" },
  { n: 2, title: "Core-Satellite Investing & Index ETFs", mission: "Hold at least $4,000 in Core ETFs" },
  { n: 3, title: "Financial Health, Valuation & Franking Credits", mission: "Compare P/E and dividend yield" },
  { n: 4, title: "Macroeconomic Drivers & Sector Rotation", mission: "Inspect Sector View and add 1 sector leader" },
  { n: 5, title: "Decoding the Equity Radar: Price vs. Volume", mission: "Place 1 trade with a Radar Thesis" },
  { n: 6, title: "Diversification & Portfolio Guardrails", mission: "Reach a 75+ Diversification Health Score" },
  { n: 7, title: "Behavioural Finance, Hype & Scam Prevention", mission: "Pass the Low-Volume Hype case study" },
  { n: 8, title: "First Paycheck to Retirement: Compounding & 12% Super", mission: "Run the 40-year Super simulator" },
  { n: 9, title: "ESG & Sustainable Investing on the ASX", mission: "Compare 2 ASX 100 ESG scorecards" },
  { n: 10, title: "Careers in Business, Finance & University Pathways", mission: "Complete the final Mastery Check" },
];
