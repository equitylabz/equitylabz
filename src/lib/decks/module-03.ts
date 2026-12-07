import { question as q, type LessonDeck } from "./types";
import { weightedLoss } from "./learning-activities";
export const module03: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · spread the drivers",
      points: ["Learn why risk depends on exposure, not the number of ticker labels."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Separate company and market risk" },
        { label: "02", value: "Stress-test concentration" },
        { label: "03", value: "Audit sectors and balance" },
      ],
    },
    {
      title: "Five miners · one shared pressure",
      points: [
        "Five mining holdings can still depend on similar commodity prices. More names do not automatically diversify economic drivers.",
      ],
      layout: "grid",
      tiles: [
        { label: "Resources", value: "BHP / FMG / RIO" },
        { label: "Common driver", value: "Commodity demand" },
        { label: "Contrast", value: "CSL · health care" },
        { label: "Contrast", value: "TLS · communications" },
      ],
    },
    {
      title: "Market risk versus company risk",
      points: [
        "Diversification can reduce company-specific exposure. It cannot remove a market-wide downturn.",
      ],
      layout: "comparison",
      tiles: [
        {
          label: "Systematic",
          value: "Shared market conditions",
          detail: "Rates, recession or broad sentiment",
        },
        {
          label: "Unsystematic",
          value: "Company-specific event",
          detail: "Operational outage or product setback",
        },
      ],
    },
    {
      title: "Diversification · diminishing risk reduction",
      points: [
        "Illustrative uncorrelated holdings: adding exposures reduces concentration, then benefits taper. Real correlations change; this is not observed volatility.",
      ],
      chart: {
        type: "line",
        label: "Hypothetical risk reduction—not a forecast",
        unit: "risk units",
        data: [1, 3, 5, 10, 15].map((n) => ({
          label: `${n} holdings`,
          value: Math.round(12 + 24 / Math.sqrt(n)),
        })),
      },
    },
    {
      title: "The Australian concentration lens",
      points: [
        "Illustrative sector weights, not current ASX 200 measurements. Financials and Materials can dominate a basket; inspect the actual fund holdings.",
      ],
      chart: {
        type: "bars",
        label: "Illustrative sector concentration",
        unit: "%",
        data: [
          { label: "Financials", value: 30 },
          { label: "Materials", value: 22 },
          { label: "Other sectors combined", value: 48 },
        ],
      },
    },
    {
      title: "Stress test · same fall, different damage",
      points: [
        "Assume one company falls 25%, with all other assets unchanged. Portfolio impact depends on its starting weight; fees and trading effects are excluded.",
      ],
      chart: {
        type: "bars",
        label: "Hypothetical portfolio loss",
        unit: "%",
        data: [
          { label: "20% company weight", value: weightedLoss(20, 25) },
          { label: "60% company weight", value: weightedLoss(60, 25) },
        ],
      },
    },
    {
      title: "Quick check · classify the outage",
      points: ["Think about which exposures share the event."],
      question: q(
        "One company's production plant closes unexpectedly. What risk does this illustrate?",
        [
          "Only currency risk",
          "Company-specific, unsystematic risk",
          "A guaranteed market-wide collapse",
        ],
        1,
        "An operational outage begins as company-specific risk. Other businesses may have different drivers; diversification does not remove broader market risk.",
      ),
    },
    {
      title: "The beginner trap · green bubbles everywhere",
      points: [
        "A quadrant describes observations. It does not measure every risk in your portfolio.",
      ],
      layout: "trap",
      tiles: [
        {
          label: "Emotional speculator",
          value: "All green = diversified",
          detail: "Confuses momentum with exposure",
        },
        {
          label: "Disciplined analyst",
          value: "Which drivers overlap?",
          detail: "Checks holdings, sectors and weight",
        },
      ],
    },
    {
      title: "Guardrails are not personal risk advice",
      points: [
        "The simulator caps individual companies at 20%. Broad core exposure is a gentle ≥40% target. ASIC regulation and a high learning score cannot guarantee safety.",
      ],
      layout: "grid",
      tiles: [
        { label: "β · Beta", value: "Sensitivity to a benchmark" },
        { label: "σ · Volatility", value: "Variation in returns" },
      ],
    },
    {
      title: "Analyst dilemma · RIO already held",
      points: [
        "FMG and CSL both show hypothetical Expansion. Your portfolio is already Materials-heavy.",
      ],
      question: q(
        "Which investigation best addresses sector concentration?",
        [
          "Compare CSL's health-care drivers and remaining risks",
          "Choose FMG because another miner must be safer",
          "Use green bubbles instead of sector evidence",
        ],
        0,
        "CSL introduces different business drivers. Compare its disclosures and weight before any virtual order; a sector difference does not guarantee better returns.",
      ),
    },
    {
      title: "Inside Equitylabz · audit your exposure",
      points: [
        "Diversification Health is a classroom indicator, not an investment rating. ETFs can overlap with your companies.",
      ],
      layout: "guide",
      tiles: [
        { label: "Portfolio", value: "Diversification Health /100" },
        { label: "Holdings", value: "Company weights" },
        { label: "Watchlist", value: "Sector discovery" },
        { label: "ASX Radar", value: "Evidence, not predictions" },
      ],
    },
    {
      title: "Thesis lab · add a different driver",
      points: [
        "Choose a sector contrast for a Materials-heavy hypothetical portfolio. Match the observation to a risk-aware role.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["CSL", "TLS", "FMG"],
        postures: [
          "High-Conviction Expansion over 1M",
          "Steady Uptrend over 1M",
          "Orderly Consolidation over 1M",
        ],
        roles: ["sector balance while retaining market risk", "an all-in replacement with no risk"],
        validAssets: ["CSL", "TLS"],
        validRoles: ["sector balance while retaining market risk"],
      },
    },
    {
      title: "Revision · weight, drivers, uncertainty",
      points: ["Count distinct exposures, not just tickers."],
      layout: "summary",
      tiles: [
        { label: "Company", value: "≤20% virtual cap" },
        { label: "Sector", value: "Different economic drivers" },
        { label: "Market", value: "Diversification has limits" },
      ],
    },
    {
      title: "Mastery · reason about portfolio risk",
      points: [
        "Three questions. Pass at 2/3 for 100 XP once. Course mastery remains separate from the Diversification Health score.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · audit towards 80/100",
      points: [
        "80/100 is a learning aim, not a credential or guarantee. Document why exposure improves rather than chasing the score.",
      ],
      kind: "mission",
      mission: {
        to: "/portfolio",
        steps: [
          "Read Diversification Health and company weights in Portfolio.",
          "Investigate an underrepresented sector in Watchlist; check fund overlap and cash.",
          "Explain one guarded virtual adjustment, then review the score and remaining risks after its fill.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Five mining companies alone are…",
      [
        "Risk-free",
        "Concentrated in shared sector drivers",
        "Automatically diversified across sectors",
      ],
      1,
      "Different names can still share commodity exposure.",
    ),
    q(
      "A 25% fall in a 20%-weight company changes the portfolio by…",
      ["5% down, all else unchanged", "25% down", "20% up"],
      0,
      "0.20 × -25% = -5% before other changes and costs.",
    ),
    q(
      "Diversification primarily reduces…",
      ["Every possible loss", "All market-wide risk", "Reliance on individual exposures"],
      2,
      "Company-specific risk can fall; market risk remains.",
    ),
  ],
};
