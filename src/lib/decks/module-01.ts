import { question as q, type LessonDeck } from "./types";
export const module01: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · follow the capital",
      points: ["Learn how ownership, capital and market trading connect."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Explain share ownership" },
        { label: "02", value: "Trace primary versus secondary capital" },
        { label: "03", value: "Plan a guarded virtual core" },
      ],
    },
    {
      title: "Your day already meets the ASX",
      points: [
        "Familiar products do not make familiar shares safe. Tickers identify companies—not recommendations.",
      ],
      layout: "grid",
      tiles: [
        { label: "Banking", value: "ASX: CBA" },
        { label: "Groceries", value: "ASX: WOW" },
        { label: "Medicines", value: "ASX: CSL" },
        { label: "Resources", value: "ASX: BHP" },
      ],
    },
    {
      title: "Equity or debt? Different promises.",
      points: ["Both can finance a business. Their risks and rights differ."],
      layout: "comparison",
      tiles: [
        {
          label: "Equity",
          value: "Part-ownership",
          detail: "Uncertain dividends and capital value",
        },
        {
          label: "Debt",
          value: "Contractual borrowing",
          detail: "Repayment terms; default risk remains",
        },
      ],
    },
    {
      title: "Two markets · trace the money",
      points: [
        "An IPO is a first public share offering. Existing trades normally fund the seller, not the company.",
      ],
      layout: "flow",
      tiles: [
        { label: "Primary", value: "Investor → new issue → company" },
        { label: "Secondary", value: "Buyer → existing shares → seller" },
      ],
    },
    {
      title: "BHP versus a broad Australian ETF",
      points: [
        "A company concentrates business exposure. A broad fund spreads it across an index. Both can lose value.",
      ],
      chart: {
        type: "bars",
        label: "Illustrative exposure breadth—not current holdings",
        unit: "",
        data: [
          { label: "BHP: one business", value: 1 },
          { label: "VAS: broad basket", value: 300 },
        ],
      },
      tiles: [
        { label: "ASX: BHP", value: "Company-specific drivers" },
        { label: "ASX: VAS", value: "Broad index exposure" },
      ],
    },
    {
      title: "Index size is not a safety rating",
      points: [
        "Market capitalisation groups companies by size. Larger does not mean risk-free; smaller does not mean unsuitable for every context.",
      ],
      layout: "flow",
      tiles: [
        { label: "Large", value: "ASX 20" },
        { label: "Broader", value: "ASX 100" },
        { label: "Beyond", value: "Smaller companies" },
      ],
    },
    {
      title: "Quick check · where does the money go?",
      points: ["Use the capital-flow model, not the company logo."],
      question: q(
        "You buy existing CBA shares from another investor. Which market is this?",
        [
          "Primary: CBA receives capital",
          "Secondary: the selling investor receives money",
          "Neither: the ASX sets the price",
        ],
        1,
        "Existing shares move between investors in the secondary market. A new issue raises capital for the company.",
      ),
    },
    {
      title: "The beginner trap · familiarity and FOMO",
      points: ["A familiar brand or viral post is a starting question, not sufficient evidence."],
      layout: "trap",
      tiles: [
        {
          label: "Emotional speculator",
          value: "Everyone knows it",
          detail: "Skips price, disclosures and risk",
        },
        {
          label: "Disciplined analyst",
          value: "What evidence is missing?",
          detail: "Checks sources and explains uncertainty",
        },
      ],
    },
    {
      title: "ASIC is a guardrail—not a guarantee",
      points: [
        "ASIC regulates markets and financial services. Regulation does not prevent every loss. Check official disclosures and licence registers; question guaranteed returns.",
      ],
      layout: "grid",
      tiles: [
        { label: "Check", value: "Official disclosures" },
        { label: "Question", value: "Urgency and guarantees" },
      ],
    },
    {
      title: "Analyst dilemma · the viral micro-cap",
      points: ["A friend pressures you to chase a TikTok ticker outside the classroom universe."],
      question: q(
        "What is the strongest learning response?",
        [
          "Ignore the simulator limits and rush in",
          "Treat popularity as verified evidence",
          "Pause, verify disclosures and choose an available classroom example",
        ],
        2,
        "Stay inside the available universe and investigate evidence. A large price move or social popularity does not prove an investment case.",
      ),
    },
    {
      title: "Inside Equitylabz · your sandbox controls",
      points: [
        "The core target is gentle guidance. Orders remain virtual, require reasoning and fill at the next simulated close.",
      ],
      layout: "guide",
      tiles: [
        { label: "Portfolio", value: "AUD $10,000 start" },
        { label: "Core ETFs", value: "≥40% teaching target" },
        { label: "Order ticket", value: "≤20% per company" },
        { label: "ASX Radar", value: "1M · inspect; never predict" },
      ],
    },
    {
      title: "Thesis lab · build a core explanation",
      points: [
        "Use a hypothetical observation, not a claim about today's market. This sentence does not place an order.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["VAS", "A200", "BHP"],
        postures: [
          "Steady Uptrend over 1M",
          "High-Conviction Expansion over 1M",
          "Orderly Consolidation over 1M",
        ],
        roles: [
          "a broad core anchor towards ≥40%",
          "a speculative all-in position",
          "a single-company replacement for every ETF",
        ],
        validAssets: ["VAS", "A200"],
        validRoles: ["a broad core anchor towards ≥40%"],
      },
    },
    {
      title: "Revision · three distinctions that matter",
      points: ["Describe the process before interpreting the price."],
      layout: "summary",
      tiles: [
        { label: "Ownership", value: "Equity ≠ debt" },
        { label: "Capital", value: "New issue ≠ existing trade" },
        { label: "Evidence", value: "Quadrant ≠ prediction" },
      ],
    },
    {
      title: "Mastery · explain, don't guess",
      points: [
        "Three questions. Pass at 2/3 for 100 XP once. Course mastery uses best attempts across all ten modules; the proposed pathway requires ≥75%.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · plan your broad core",
      points: [
        "Learning exercise only—not personal advice. Multi-day volume may be unavailable in connected data.",
      ],
      kind: "mission",
      mission: {
        to: "/radar",
        steps: [
          "Select 1M in ASX Radar; inspect VAS or A200 if supplied.",
          "Open Portfolio and plan at least $4,000 of an eligible core ETF.",
          "Write a thesis, queue a practice order, then review after the next simulated close.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "A share represents…",
      ["A guaranteed payment", "A small ownership interest", "A loan with fixed repayment"],
      1,
      "Equity is ownership with uncertain outcomes.",
    ),
    q(
      "Who normally receives money from an existing CBA share trade?",
      ["The company", "ASIC", "The selling investor"],
      2,
      "Secondary trading normally transfers money to the seller.",
    ),
    q(
      "Which statement is accurate?",
      [
        "A broad ETF reduces some company risk, not all market risk",
        "ASX size guarantees safety",
        "A green quadrant guarantees growth",
      ],
      0,
      "Diversification spreads exposure without guaranteeing returns.",
    ),
  ],
};
