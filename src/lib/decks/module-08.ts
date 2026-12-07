import { question as q, type LessonDeck } from "./types";
export const module08: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · time is the quiet multiplier",
      points: ["Model compounding, fees and tax using clearly labelled illustrative assumptions."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Apply FV = PV(1 + r)^n" },
        { label: "02", value: "Explain the 12% SG engine" },
        { label: "03", value: "Compare fees and tax settings" },
      ],
    },
    {
      title: "The 10-Year Head Start",
      points: ["Illustrative 7% a year, before fees and tax. Not a forecast."],
      layout: "grid",
      tiles: [
        { label: "Investor A", value: "$50/wk · ages 18–28" },
        { label: "Contributed", value: "$26,000" },
        { label: "Investor B", value: "$50/wk · ages 28–65" },
        { label: "Contributed", value: "$96,200" },
        { label: "Age 65 · A vs B", value: "≈ $439k vs ≈ $417k" },
      ],
    },
    {
      title: "Simple interest vs compound returns",
      points: ["Compounding earns returns on earlier returns. Returns can also be negative in some years."],
      layout: "comparison",
      tiles: [
        { label: "Simple · 7% on $1,000", value: "$70 every year", detail: "10 years ≈ $1,700" },
        { label: "Compound · FV = PV(1 + r)^n", value: "Growth on growth", detail: "10 years ≈ $1,967" },
      ],
    },
    {
      title: "Exponential compounding · A vs B",
      points: ["Values in $ thousands. A stops contributing at 28; B contributes for 37 years. Illustrative 7% each year."],
      chart: {
        type: "line",
        label: "Illustrative balance by age",
        unit: "$k",
        series: ["Investor A", "Investor B"],
        data: [
          { label: "18", value: 0, second: 0 },
          { label: "28", value: 36, second: 0 },
          { label: "38", value: 71, second: 36 },
          { label: "48", value: 139, second: 107 },
          { label: "58", value: 273, second: 246 },
          { label: "65", value: 439, second: 417 },
        ],
      },
    },
    {
      title: "The Australian superannuation engine",
      points: ["Super is generally preserved until a condition of release, such as retirement after preservation age."],
      layout: "flow",
      tiles: [
        { label: "Input", value: "12% Employer SG" },
        { label: "Growth", value: "+ compounding returns" },
        { label: "Costs", value: "− fees" },
        { label: "Tax", value: "− 15% on concessional contributions" },
        { label: "Result", value: "Retirement balance" },
      ],
      sources: [
        {
          label: "ATO · Super guarantee",
          url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/paying-super-contributions/how-much-super-to-pay",
        },
      ],
    },
    {
      title: "Australian tax basics · three settings",
      points: ["Simplified overview. Thresholds, caps and personal situations change outcomes."],
      layout: "comparison",
      tiles: [
        { label: "15% Super Tax", value: "Concessional contributions", detail: "Generally taxed 15% in the fund" },
        { label: "Marginal Income Tax", value: "Wages and investment income", detail: "Rate rises with taxable income" },
        { label: "50% CGT Discount", value: "Assets held ≥ 12 months", detail: "Individuals halve eligible gains" },
      ],
      sources: [
        { label: "ATO · CGT discount", url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/capital-gains-tax/cgt-discount" },
      ],
    },
    {
      title: "Quick check · Rule of 72",
      points: ["A rough mental estimate, not a guarantee of returns."],
      question: q(
        "At an illustrative 8% a year, roughly how long until a balance doubles?",
        ["About 4 years", "About 9 years", "About 18 years"],
        1,
        "Rule of 72: 72 ÷ 8 = 9 years. It is an approximation and assumes steady returns that real markets do not deliver.",
      ),
    },
    {
      title: "The beginner trap · 'fees are only 1%'",
      points: ["A small yearly percentage is charged on the whole balance, every year, for decades."],
      layout: "trap",
      tiles: [
        { label: "Impulse", value: "1% is too small to matter", detail: "Looks at one year" },
        { label: "Analysis", value: "Compound the fee over 47 years", detail: "Compares net outcomes" },
      ],
    },
    {
      title: "Fees compound too",
      points: ["Illustrative $10,000 at age 18, 7% before fees, until 65. No contributions or tax shown."],
      chart: {
        type: "bars",
        label: "Illustrative balance at 65",
        unit: "$k",
        data: [
          { label: "0.18% fee", value: 221 },
          { label: "1.45% fee", value: 121 },
        ],
      },
      sources: [
        { label: "ATO · YourSuper comparison tool", url: "https://www.ato.gov.au/calculators-and-tools/super-yoursuper-comparison-tool" },
      ],
    },
    {
      title: "Analyst dilemma · your first super fund",
      points: ["Age 18. Default option charges 1.45%; a low-cost growth index option charges 0.18%. Both are hypothetical."],
      question: q(
        "What is the most evidence-based first step?",
        [
          "Pick whichever fund advertised most",
          "Compare fees, investment option risk and insurance using official tools, then discuss with a trusted adult",
          "Switch immediately because low fees guarantee higher returns",
        ],
        1,
        "Fees matter greatly over decades, but risk level, insurance and personal circumstances matter too. Lower fees do not guarantee higher returns.",
      ),
    },
    {
      title: "Inside Equitylabz · long-horizon thinking",
      points: ["The simulator uses end-of-day data and next-close fills. It models no super, fees or tax."],
      layout: "guide",
      tiles: [
        { label: "Watchlist", value: "Core ETFs such as VAS and VGS" },
        { label: "Portfolio", value: "Equity history chart" },
        { label: "Order ticket", value: "Thesis before every order" },
        { label: "Limit", value: "No real money or tax" },
      ],
    },
    {
      title: "Thesis lab · a long-term compounding thesis",
      points: ["Frame a broad core ETF as long-horizon learning, never a guaranteed outcome."],
      kind: "reflect",
      thesis: {
        assets: ["VAS", "VGS", "PLS"],
        postures: [
          "a long-horizon, diversified core observation with fees noted",
          "a short-term price-spike observation",
        ],
        roles: [
          "a core holding reviewed for fees, diversification and risk",
          "doubling my money fast with a guaranteed return",
        ],
        validAssets: ["VAS", "VGS"],
        validRoles: ["a core holding reviewed for fees, diversification and risk"],
      },
    },
    {
      title: "Revision · time, fees, tax",
      points: ["Start early, keep costs visible and understand the rules before projecting."],
      layout: "summary",
      tiles: [
        { label: "Time", value: "FV = PV(1 + r)^n" },
        { label: "Fees", value: "Compound against you" },
        { label: "Tax", value: "15% super · 50% CGT discount" },
        { label: "Growth rate", value: "CAGR % summarises past growth" },
      ],
    },
    {
      title: "Mastery · compounding and super",
      points: ["Three questions · pass at 2/3 · 100 XP once. All projections are illustrative."],
      kind: "mastery",
    },
    {
      title: "Simulator mission · project, then reflect",
      points: ["Use the 40-year Super simulator below this deck, then reflect on your Portfolio history."],
      kind: "mission",
      mission: {
        to: "/portfolio",
        steps: [
          "In the 40-year Super simulator, model 12% SG on an illustrative salary from age 18.",
          "Run an illustrative 5% Conservative and 7% Growth return, and record both projections; higher growth assumptions carry more risk.",
          "Open Portfolio, review your equity history, and write one sentence on what time and fees change.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Why did Investor A finish ahead despite contributing less?",
      ["A earned a higher return rate", "A's money compounded for longer", "B paid more tax"],
      1,
      "Both used the same illustrative 7%; A's contributions simply had ten extra years to compound.",
    ),
    q(
      "In Australia, the 50% CGT discount generally applies to individuals who…",
      ["sell an eligible asset held at least 12 months", "sell within a week", "hold only cash"],
      0,
      "Individuals can generally discount eligible capital gains by 50% after holding an asset for at least 12 months.",
    ),
    q(
      "A 1.45% yearly fee compared with 0.18% over 47 years…",
      ["makes no difference", "can roughly halve an illustrative final balance", "always lowers risk"],
      1,
      "In the illustrative example $10,000 grows to about $121k versus $221k; fees compound like returns.",
    ),
  ],
};
