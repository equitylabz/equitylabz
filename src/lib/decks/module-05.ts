import { question as q, type LessonDeck } from "./types";
export const module05: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · price is not value",
      points: ["Explain valuation using earnings, scale and evidence—not the share-price sticker."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Calculate P/E and yield" },
        { label: "02", value: "Explain tax imputation" },
        { label: "03", value: "Compare similar businesses" },
      ],
    },
    {
      title: "$20 versus $200 · which company is larger?",
      points: [
        "Hypothetical companies: share price alone cannot establish company value. Multiply price by shares outstanding.",
      ],
      layout: "comparison",
      tiles: [
        { label: "Company A", value: "$20 × 1bn = $20bn" },
        { label: "Company B", value: "$200 × 50m = $10bn" },
      ],
    },
    {
      title: "Revenue, earnings and equity",
      points: [
        "Ratios summarise different questions. Read definitions and accounting periods before comparing.",
      ],
      layout: "summary",
      tiles: [
        { label: "Revenue", value: "Sales before costs" },
        { label: "EPS ($)", value: "Profit per share" },
        { label: "ROE %", value: "Profit relative to equity" },
      ],
    },
    {
      title: "P/E · price divided by earnings",
      points: [
        "Hypothetical $45 price and $3 EPS give 15×. A ratio is not a verdict; negative or unusual earnings can make it misleading.",
      ],
      diagram: "valuation",
      tiles: [
        { label: "Formula", value: "P/E = Price ÷ EPS" },
        { label: "Worked example", value: "$45 ÷ $3 = 15×" },
      ],
    },
    {
      title: "Growth expectations versus mature earnings",
      points: [
        "Illustrative ratios using real ticker names—not current valuations. Compare growth, risk and accounting before judging a higher or lower P/E.",
      ],
      table: {
        caption: "Illustrative income comparison—not current dividends or franking",
        columns: ["Scenario", "Div Yield %", "Franking assumption"],
        rows: [
          ["XRO", "0%", "No dividend assumed"],
          ["CBA", "3.5%", "Fully franked assumed"],
          ["WES", "3.0%", "Fully franked assumed"],
        ],
      },
      chart: {
        type: "bars",
        label: "Hypothetical P/E comparison—not observed Yahoo metrics",
        unit: "× P/E",
        data: [
          { label: "XRO · growth case", value: 60 },
          { label: "CBA · mature case", value: 22 },
          { label: "WES · mature case", value: 25 },
        ],
      },
      tiles: [
        { label: "XRO scenario", value: "More growth expected" },
        { label: "CBA / WES scenario", value: "Dividends are uncertain" },
      ],
    },
    {
      title: "Franking · trace tax already paid",
      points: [
        "Illustrative fully franked dividend at 30% company tax: $100 profit → $30 tax + $70 cash dividend. Eligibility and actual tax outcomes vary.",
      ],
      diagram: "franking",
      sources: [
        {
          label: "ATO · How dividends are taxed",
          url: "https://www.ato.gov.au/forms-and-instructions/you-and-your-shares-2021/how-dividends-are-taxed",
        },
      ],
    },
    {
      title: "Quick check · calculate the multiple",
      points: ["Keep the price and EPS on a comparable basis."],
      question: q(
        "A $45.00 share has annual EPS of $3.00. What is P/E?",
        ["15.0×", "135.0×", "6.7×"],
        0,
        "P/E = $45 ÷ $3 = 15×. This measures the price per dollar of annual earnings, not a guaranteed return or a stand-alone bargain rating.",
      ),
    },
    {
      title: "The beginner trap · low P/E must be cheap",
      points: [
        "A shrinking earnings base, unusual profit or high debt can change the interpretation.",
      ],
      layout: "trap",
      tiles: [
        {
          label: "Impulse",
          value: "Lowest multiple wins",
          detail: "Ignores business deterioration",
        },
        {
          label: "Analysis",
          value: "Why is the multiple low?",
          detail: "Checks cash, debt and earnings quality",
        },
      ],
    },
    {
      title: "Disclosure before a ratio claim",
      points: [
        "Check source, date and earnings basis. Dividends and franking are not guaranteed; unavailable Yahoo metrics stay unavailable. Do not invent numbers for a trade thesis.",
      ],
      layout: "grid",
      tiles: [
        { label: "Div Yield %", value: "Dividend ÷ price × 100" },
        { label: "Franking %", value: "Credit attachment, not yield" },
      ],
    },
    {
      title: "Analyst dilemma · 11× or 24×?",
      points: [
        "Hypothetical: one business is shrinking at 11×; another grows earnings 18% yearly at 24×. Neither price proves value.",
      ],
      question: q(
        "What is the strongest next step?",
        [
          "Select 11× because lower always means cheaper",
          "Compare growth durability, debt, cash flow and valuation risk",
          "Select 24× because growth is guaranteed",
        ],
        1,
        "A low multiple may reflect a deteriorating business; a high multiple may reflect optimistic expectations. Investigate both rather than assuming either is a bargain.",
      ),
    },
    {
      title: "Inside Equitylabz · compare supplied metrics",
      points: [
        "Ticker cards show P/E, dividend yield and market cap when supplied. Read provenance; record Not supplied rather than substituting lesson figures.",
      ],
      layout: "guide",
      tiles: [
        { label: "Ticker card", value: "P/E ratio" },
        { label: "Ticker card", value: "Dividend yield" },
        { label: "Ticker card", value: "Market cap / source date" },
        { label: "Evidence", value: "News & company announcements" },
      ],
    },
    {
      title: "Thesis lab · valuation with uncertainty",
      points: [
        "This practice sentence cites fictional metrics explicitly. A simulator trade must use supplied evidence or acknowledge missing fields.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["CBA", "WES", "WOW"],
        postures: [
          "Steady Uptrend with illustrative P/E 15× and yield 3%",
          "Orderly Consolidation with valuation fields not supplied",
        ],
        roles: [
          "a peer-comparison hypothesis, not a valuation guarantee",
          "a risk-free purchase because the P/E is low",
        ],
        validAssets: ["CBA", "WES", "WOW"],
        validRoles: ["a peer-comparison hypothesis, not a valuation guarantee"],
      },
    },
    {
      title: "Revision · three valuation checks",
      points: ["A single ratio cannot explain a whole company."],
      layout: "summary",
      tiles: [
        { label: "Earnings", value: "EPS and cash quality" },
        { label: "Scale", value: "MCap, not price alone" },
        { label: "Income", value: "Yield and franking differ" },
      ],
    },
    {
      title: "Mastery · calculate, then qualify",
      points: [
        "Three questions · pass at 2/3 · 100 XP once. Tax examples are educational, not personal tax advice.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · compare two peers",
      points: [
        "No forced trade: investigate first. Never copy hypothetical lesson ratios into a connected trade record.",
      ],
      kind: "mission",
      mission: {
        to: "/radar",
        steps: [
          "Inspect two available same-sector peers; record supplied P/E, yield, market cap and dates.",
          "Mark missing fields unavailable and compare disclosures or evidence limitations.",
          "If you choose a virtual trade, use Add to Portfolio and write a supplied-evidence thesis within the guardrails.",
        ],
      },
    },
  ],
  mastery: [
    q("Price $45 divided by EPS $3 gives…", ["3×", "15×", "45×"], 1, "$45 ÷ $3 = 15×."),
    q(
      "What does a franking credit represent?",
      ["Company tax already paid", "A guaranteed cash bonus", "A stock-market fee"],
      0,
      "Credits attach company tax already paid; shareholder eligibility and tax outcomes vary.",
    ),
    q(
      "Which conclusion is sound?",
      [
        "The $200 share must be the larger company",
        "Low P/E guarantees a bargain",
        "Compare earnings quality and shares outstanding, not price alone",
      ],
      2,
      "Scale and valuation require context, not a price sticker or one ratio.",
    ),
  ],
};
