import { question as q, type LessonDeck } from "./types";
import { feeGrowth } from "./learning-activities";
export const module02: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · allocate before selecting",
      points: ["Build a portfolio explanation around roles, overlap and costs."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Distinguish core and satellites" },
        { label: "02", value: "Compare ETF exposure and fees" },
        { label: "03", value: "Test a 45% core plan" },
      ],
    },
    {
      title: "A teenager's classroom allocation",
      points: [
        "Illustrative allocation—not a recommended personal portfolio. Cash and funds also have risks and trade-offs.",
      ],
      layout: "grid",
      tiles: [
        { label: "Core", value: "45% broad ETFs" },
        { label: "Satellites", value: "45% researched companies" },
        { label: "Cash", value: "10% unallocated" },
        { label: "Virtual capital", value: "AUD $10,000" },
      ],
    },
    {
      title: "Active selection versus passive indexing",
      points: [
        "Neither approach guarantees performance. Costs, concentration and methodology matter.",
      ],
      layout: "comparison",
      tiles: [
        {
          label: "Active",
          value: "Select individual exposures",
          detail: "Research and monitoring required",
        },
        {
          label: "Passive",
          value: "Track an index basket",
          detail: "Index concentration still matters",
        },
      ],
    },
    {
      title: "Allocation lab · move the core",
      points: [
        "Adjust the core share. Cash remains 10%; satellites take the remainder. The app's 40% target stays gentle guidance.",
      ],
      chart: {
        type: "donut",
        label: "Hypothetical core–satellite allocation",
        unit: "%",
        interactive: true,
        data: [
          { label: "Core ETFs", value: 45 },
          { label: "Satellites", value: 45 },
          { label: "Cash", value: 10 },
        ],
      },
    },
    {
      title: "VAS, VGS and NDQ · read the exposure",
      points: [
        "Australian, global and Nasdaq-focused baskets differ. Check holdings, currency and overlap; overseas does not automatically mean balanced.",
      ],
      layout: "grid",
      chart: {
        type: "bars",
        label: "Illustrative exposure mix—not current fund weights",
        unit: "%",
        series: ["Banks / miners", "Technology / health care"],
        data: [
          { label: "VAS", value: 60, second: 10 },
          { label: "VGS", value: 25, second: 35 },
          { label: "NDQ", value: 10, second: 60 },
        ],
      },
      tiles: [
        { label: "ASX: VAS", value: "Broad Australian shares" },
        { label: "ASX: VGS", value: "Developed global shares" },
        { label: "ASX: NDQ", value: "Nasdaq-focused satellite" },
        { label: "ASX: A200 / IOZ", value: "Australian index examples" },
      ],
    },
    {
      title: "Fee drag · small percentages compound",
      points: [
        "Hypothetical $10,000, 5% annual gross return, no contributions or tax. Rates illustrate fee effects—not current fund fees or forecasts.",
      ],
      chart: {
        type: "line",
        label: "Illustrative 20-year fee comparison",
        unit: "AUD $",
        series: ["0.04% fee", "1.25% fee"],
        data: [0, 5, 10, 15, 20].map((year) => ({
          label: `${year}y`,
          value: Math.round(feeGrowth(10000, 5, 0.04, year)),
          second: Math.round(feeGrowth(10000, 5, 1.25, year)),
        })),
      },
    },
    {
      title: "Quick check · what does one ETF unit do?",
      points: ["Diversification and costs are separate questions."],
      question: q(
        "Why can a broad index ETF diversify company exposure?",
        [
          "It guarantees a positive return",
          "It spreads exposure across many underlying holdings",
          "Every ETF holds every sector equally",
        ],
        1,
        "A basket reduces reliance on one company. Check actual holdings and MER; some funds remain concentrated and all can lose value.",
      ),
    },
    {
      title: "The beginner trap · collecting ETF labels",
      points: ["More fund names do not necessarily add more independent exposure."],
      layout: "trap",
      tiles: [
        {
          label: "Emotional speculator",
          value: "Three funds = three times safer",
          detail: "Ignores overlapping holdings",
        },
        {
          label: "Disciplined analyst",
          value: "Look through the basket",
          detail: "Checks sector, geography and currency",
        },
      ],
    },
    {
      title: "Fund documents · look beyond the name",
      points: [
        "Read the product disclosure statement, fee information and holdings. NAV describes underlying net asset value; MER describes ongoing management costs, not every trading cost.",
      ],
      layout: "grid",
      tiles: [
        { label: "NAV", value: "Underlying net asset value" },
        { label: "MER %", value: "Ongoing management costs" },
      ],
    },
    {
      title: "Analyst dilemma · 18% core, 82% stocks",
      points: [
        "Your classroom mix is concentrated. The 40% core target is a learning benchmark, not a trade-eligibility gate.",
      ],
      question: q(
        "Which response best tests a balanced plan?",
        [
          "Review cash, overlap and exposure; plan towards ≥40% broad core",
          "Buy the biggest recent winner without research",
          "Assume all ETFs are eligible core funds",
        ],
        0,
        "Audit the allocation, distinguish broad core funds from satellites and plan a gradual virtual adjustment. Guardrails do not constitute personal advice.",
      ),
    },
    {
      title: "Inside Equitylabz · check the mix",
      points: [
        "Use current displayed values. Missing connected coverage must not be mistaken for live data.",
      ],
      layout: "guide",
      tiles: [
        { label: "Portfolio", value: "Core ETFs percentage" },
        { label: "Watchlist", value: "ETF categories" },
        { label: "Order ticket", value: "Thesis and cash checks" },
        { label: "ASX Radar", value: "Observe price and volume" },
      ],
    },
    {
      title: "Thesis lab · global exposure with purpose",
      points: [
        "VGS is broad global exposure; NDQ is a focused satellite. Match the role to the basket and acknowledge currency risk.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["VGS", "NDQ", "VAS"],
        postures: [
          "Steady Uptrend over 1M",
          "Orderly Consolidation over 1M",
          "High-Conviction Expansion over 1M",
        ],
        roles: [
          "global diversification with overlap and currency checks",
          "a guaranteed return with no currency risk",
        ],
        validAssets: ["VGS", "NDQ"],
        validRoles: ["global diversification with overlap and currency checks"],
      },
    },
    {
      title: "Revision · basket, role, cost",
      points: ["Investigate what a fund owns, not just its ticker."],
      layout: "summary",
      tiles: [
        { label: "Exposure", value: "Holdings and overlap" },
        { label: "Role", value: "Broad core or focused satellite" },
        { label: "Cost", value: "MER, spread and other fees" },
      ],
    },
    {
      title: "Mastery · allocation reasoning",
      points: [
        "Three questions. Pass at 2/3 for 100 XP once. Improved attempts update the existing learning record, not a second reward.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · test a 45% core",
      points: [
        "45% is this mission's stretch target. The general 40% teaching target and trading checks stay unchanged.",
      ],
      kind: "mission",
      mission: {
        to: "/portfolio",
        steps: [
          "Read Core ETFs and the allocation chart in Portfolio.",
          "Plan towards ≥45% broad core; check company caps and available cash.",
          "Queue a thesis-backed virtual adjustment and review the mix after its simulated fill.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "A broad ETF unit usually gives…",
      ["Exposure to many underlying assets", "Guaranteed interest", "Only one company's exposure"],
      0,
      "A broad basket spreads company exposure but retains market risk.",
    ),
    q("40% of AUD $10,000 equals…", ["$400", "$2,000", "$4,000"], 2, "Multiply $10,000 by 0.40."),
    q(
      "Why inspect VGS and NDQ together?",
      [
        "Both guarantee growth",
        "They may overlap and have currency or sector concentration",
        "Every overseas fund is a broad core",
      ],
      1,
      "Look through the holdings and match each basket to its role.",
    ),
  ],
};
