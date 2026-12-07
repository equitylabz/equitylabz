export const COURSE_PHASES = [
  "Sandbox Readiness",
  "Market Intelligence",
  "Wealth & Pathways",
] as const;
export type Module = {
  n: number;
  position: number;
  phase: 0 | 1 | 2;
  title: string;
  mission: string;
};
/** n is a permanent learning/XP identity, not the displayed course position. */
export const MODULES: Module[] = [
  {
    n: 1,
    position: 1,
    phase: 0,
    title: "How the ASX & Capital Markets Work",
    mission: "Inspect a broad ETF and plan a $4,000 virtual core",
  },
  {
    n: 2,
    position: 2,
    phase: 0,
    title: "Asset Allocation Strategy & ETFs",
    mission: "Explore a 45% core ETF learning target",
  },
  {
    n: 6,
    position: 3,
    phase: 0,
    title: "Risk, Diversification & Sector Balance",
    mission: "Audit sector balance and aim for 80/100 Diversification Health",
  },
  {
    n: 5,
    position: 4,
    phase: 1,
    title: "Mastering the ASX Conviction Radar",
    mission: "Inspect price and volume; record one evidence-based thesis",
  },
  {
    n: 3,
    position: 5,
    phase: 1,
    title: "Company Fundamentals & Valuation",
    mission: "Compare valuation, cash flow and economic drivers",
  },
  {
    n: 7,
    position: 6,
    phase: 1,
    title: "Behavioural Finance & The Radar Thesis",
    mission: "Challenge a bias and rewrite a hype-driven thesis",
  },
  {
    n: 4,
    position: 7,
    phase: 1,
    title: "Consumer Protection & ASIC Rules",
    mission: "Build a source-verification and scam-response checklist",
  },
  {
    n: 8,
    position: 8,
    phase: 2,
    title: "Compounding, Superannuation & Tax",
    mission: "Compare fees in the 40-year Super simulator",
  },
  {
    n: 9,
    position: 9,
    phase: 2,
    title: "ESG, Ethics & Corporate Governance",
    mission: "Compare two company disclosures and governance evidence",
  },
  {
    n: 10,
    position: 10,
    phase: 2,
    title: "Finance Careers & Portfolio Defense",
    mission: "Connect career skills to an evidence-based portfolio defense",
  },
];
