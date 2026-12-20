import { question as q, type LessonDeck } from "./types";
export const module10: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · steward, not speculator",
      points: ["Synthesise the course into a defensible capstone and explore real career paths."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Explain Balanced Mastery (50/30/20)" },
        { label: "02", value: "Map finance career pathways" },
        { label: "03", value: "Prepare a Portfolio Defense" },
      ],
    },
    {
      title: "From classroom sandbox to further pathways",
      points: ["Skills here transfer to study and work. University recognition is proposed, not confirmed."],
      layout: "grid",
      tiles: [
        { label: "Evidence", value: "Theses with sources" },
        { label: "Numeracy", value: "Returns, risk, fees" },
        { label: "Ethics", value: "Governance and disclosure" },
        { label: "Communication", value: "Defend your reasoning" },
      ],
    },
    {
      title: "Speculative trader vs portfolio steward",
      points: ["Judge the process, not one lucky result."],
      layout: "comparison",
      tiles: [
        { label: "Speculator", value: "Chases one hot stock", detail: "Concentrated, unexplained risk" },
        { label: "Steward", value: "Core-satellite with theses", detail: "Diversified, reviewed, documented" },
      ],
    },
    {
      title: "Australian career pathways",
      points: ["Examples only; entry routes vary across universities, TAFE and employers."],
      layout: "grid",
      tiles: [
        { label: "Equity Analyst", value: "Valuation and research" },
        { label: "Risk & Compliance", value: "Rules and controls" },
        { label: "FinTech Product Builder", value: "Data and software" },
        { label: "ESG Strategist", value: "Sustainability evidence" },
        { label: "Wealth Planner", value: "Licensed client advice" },
      ],
    },
    {
      title: "Balanced Mastery Score · proposed formula",
      points: ["A proposed classroom scoring model, not an official ranking."],
      layout: "flow",
      tiles: [
        { label: "50%", value: "Risk-adjusted return", detail: "Sharpe-style: return per unit of risk" },
        { label: "30%", value: "Diversification Health" },
        { label: "20%", value: "EquityED Mastery" },
      ],
    },
    {
      title: "Graduation checklist · proposed pathway",
      points: ["Previews only. No JCU micro-credential, QTAC adjustment or partner bursary is issued or confirmed."],
      layout: "summary",
      tiles: [
        { label: "Mastery", value: "≥ 75% across all ten checks" },
        { label: "Theses", value: "3 logged Radar theses" },
        { label: "Defense", value: "Submitted Portfolio Defense" },
        { label: "Status", value: "Not confirmed · pending partners" },
      ],
    },
    {
      title: "Quick check · why 50/30/20?",
      points: ["Think about what a single-stock gamble does to each part."],
      question: q(
        "Why does Balanced Mastery penalise a reckless single-stock bet?",
        [
          "It ignores returns entirely",
          "High volatility lowers risk-adjusted return and concentration lowers Diversification Health",
          "Single stocks are banned",
        ],
        1,
        "A big gain with big swings scores less per unit of risk, and one holding scores poorly on diversification.",
      ),
    },
    {
      title: "The beginner trap · 'top return wins'",
      points: ["Raw return rewards luck. The proposed score rewards process."],
      layout: "trap",
      tiles: [
        { label: "Impulse", value: "All-in on the biggest mover", detail: "One outcome, high risk" },
        { label: "Analysis", value: "Return per unit of risk", detail: "Balanced and explained" },
      ],
    },
    {
      title: "Risk-adjusted return in plain English",
      points: ["Illustrative: two portfolios, same 12% return. Smoother swings earn a higher risk-adjusted score."],
      chart: {
        type: "bars",
        label: "Illustrative return ÷ volatility",
        unit: "×",
        data: [
          { label: "Steady · 12% / 8%", value: 1.5 },
          { label: "Volatile · 12% / 24%", value: 0.5 },
        ],
      },
    },
    {
      title: "Analyst dilemma · final championship week",
      points: ["You rank #4 with 42% Core ETFs and 2 logged theses; 3 are required for eligibility."],
      question: q(
        "What is the strongest move?",
        [
          "Buy one volatile stock to jump the rankings",
          "Log a third evidence-based thesis and keep your diversified core",
          "Delete theses to look simpler",
        ],
        1,
        "Eligibility needs a third thesis, and a last-minute gamble would hurt risk-adjusted return and diversification.",
      ),
    },
    {
      title: "Capstone Portfolio Defense structure",
      points: ["The app accepts 150–300 words with 1–3 thesis evidence items; aim for three strong theses."],
      layout: "flow",
      tiles: [
        { label: "Evidence", value: "Up to 3 Radar theses" },
        { label: "Strategy", value: "Core-satellite summary" },
        { label: "Reflection", value: "≈ 250 words" },
      ],
    },
    {
      title: "Thesis lab · capstone synthesis",
      points: ["Synthesise strategy, evidence and risk in one sentence."],
      kind: "reflect",
      thesis: {
        assets: ["VAS", "VGS", "CBA"],
        postures: [
          "a diversified core-satellite record supported by logged Radar theses",
          "a single recent price jump",
        ],
        roles: [
          "a capstone defense explaining risk-adjusted decisions and lessons learned",
          "proof I will beat the market next year",
        ],
        validAssets: ["VAS", "VGS", "CBA"],
        validRoles: ["a capstone defense explaining risk-adjusted decisions and lessons learned"],
      },
    },
    {
      title: "Revision · the whole course",
      points: ["Markets, risk, evidence, ethics and long horizons, defended clearly."],
      layout: "summary",
      tiles: [
        { label: "Phase 1", value: "Sandbox readiness" },
        { label: "Phase 2", value: "Market intelligence" },
        { label: "Phase 3", value: "Wealth & pathways" },
        { label: "Capstone", value: "Portfolio Defense" },
      ],
    },
    {
      title: "Capstone mastery check",
      points: ["Three questions · pass at 2/3 · 100 XP once. The ≥75% course mastery uses all ten modules; the credential is a non-issued preview."],
      kind: "mastery",
    },
    {
      title: "Simulator mission · defend your portfolio",
      points: ["Submissions lock once valid, and the 150 XP is paid once."],
      kind: "mission",
      mission: {
        to: "/competition",
        steps: [
          "Open Competition → Portfolio Defense.",
          "Attach up to three of your strongest Radar theses and summarise your core-satellite strategy.",
          "Submit a 150–300 word defense (+150 XP once), then view the non-issued pathway preview.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "In the proposed Balanced Mastery Score, diversification is worth…",
      ["50%", "30%", "20%"],
      1,
      "50% risk-adjusted return, 30% Diversification Health, 20% mastery.",
    ),
    q(
      "Two portfolios both return 12%. Which scores higher risk-adjusted?",
      ["The one with smaller swings", "The one with larger swings", "They are always equal"],
      0,
      "Risk-adjusted return divides return by volatility, so smoother is higher.",
    ),
    q(
      "Does completing the course issue a JCU micro-credential today?",
      ["Yes, automatically", "Only for the top rank", "No; it is a proposed, non-issued preview"],
      2,
      "University and bursary pathways are proposed and pending confirmation.",
    ),
  ],
};
