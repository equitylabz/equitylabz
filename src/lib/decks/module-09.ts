import { question as q, type LessonDeck } from "./types";
export const module09: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · evidence beyond profit",
      points: ["Judge ESG claims and governance using disclosures, not slogans."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Define ESG (E • S • G)" },
        { label: "02", value: "Spot greenwashing red flags" },
        { label: "03", value: "Write a governance-aware thesis" },
      ],
    },
    {
      title: "Why investors screen beyond profit",
      points: ["Many large investors consider long-term risks that may not appear in this year's earnings."],
      layout: "grid",
      tiles: [
        { label: "Climate transition", value: "Changing costs and rules" },
        { label: "Safety", value: "Licence to operate" },
        { label: "Boards", value: "Oversight of management" },
        { label: "Reputation", value: "Customer and community trust" },
      ],
    },
    {
      title: "Ethical exclusions vs ESG integration",
      points: ["Two different methods. Neither guarantees better returns or a perfectly ethical portfolio."],
      layout: "comparison",
      tiles: [
        { label: "Exclusions", value: "Remove whole industries", detail: "Values-based screen, e.g. ETHI's approach" },
        { label: "Integration", value: "Weigh ESG risks in analysis", detail: "Company can stay if risks are managed" },
      ],
    },
    {
      title: "The three-pillar ESG matrix",
      points: ["Ask which evidence each pillar needs and who audited it."],
      layout: "grid",
      tiles: [
        { label: "Environmental", value: "Emissions & transition", detail: "Scope 1/2/3 reporting" },
        { label: "Social", value: "Safety & community", detail: "Injury rates, supply chains" },
        { label: "Governance", value: "Independent boards & pay", detail: "Board Independence, AGM Voting" },
      ],
    },
    {
      title: "Sector composition · broad vs screened",
      points: ["Illustrative percentages only, not current fund holdings. Check each issuer's latest fact sheet."],
      chart: {
        type: "bars",
        label: "Illustrative sector weights",
        unit: "%",
        series: ["Broad fund (VAS-style)", "Screened fund (ETHI-style)"],
        data: [
          { label: "Financials", value: 30, second: 20 },
          { label: "Materials", value: 22, second: 3 },
          { label: "Energy", value: 4, second: 0 },
          { label: "Technology", value: 3, second: 30 },
          { label: "Health care", value: 9, second: 15 },
        ],
      },
    },
    {
      title: "ASIC greenwashing red flags",
      points: ["Pause when claims sound bigger than the evidence supplied."],
      layout: "grid",
      tiles: [
        { label: "Vague", value: "'Eco-friendly' without detail" },
        { label: "Absolute", value: "'100% carbon neutral' unexplained" },
        { label: "Unsupported", value: "Targets with no plan" },
        { label: "Selective", value: "Hiding offsets or exclusions" },
      ],
      sources: [
        { label: "ASIC · INFO 271 greenwashing", url: "https://www.asic.gov.au/regulatory-resources/financial-services/how-to-avoid-greenwashing-when-offering-or-promoting-sustainability-related-products/" },
      ],
    },
    {
      title: "Quick check · which pillar?",
      points: ["Classify the evidence before judging the company."],
      question: q(
        "The CEO also chairs the board, which approved a large bonus despite a failed audit. Which pillar is this mainly?",
        ["Environmental (E)", "Social (S)", "Governance (G)"],
        2,
        "Board independence and executive pay oversight are Governance. Emissions would be E; worker safety would be S.",
      ),
    },
    {
      title: "The beginner trap · 'green label means good'",
      points: ["A fund or company name is marketing; holdings and methods are evidence."],
      layout: "trap",
      tiles: [
        { label: "Impulse", value: "The label says sustainable", detail: "Trusts the brand" },
        { label: "Analysis", value: "Read the method and holdings", detail: "Checks what is excluded" },
      ],
    },
    {
      title: "Shareholders have a voice",
      points: ["Shareholders can vote at an AGM on directors and the remuneration report. Two consecutive 25%+ 'no' votes on pay can trigger a board spill resolution."],
      layout: "flow",
      tiles: [
        { label: "Disclose", value: "Annual report" },
        { label: "Question", value: "AGM" },
        { label: "Vote", value: "Directors & pay" },
      ],
    },
    {
      title: "Analyst dilemma · '100% Carbon Neutral'",
      points: ["A hypothetical company advertises carbon neutrality but has no board-audited transition targets."],
      question: q(
        "What is the most careful response?",
        [
          "Accept it; advertising must be true",
          "Treat it as a possible greenwashing signal and look for offsets, scope coverage and audited targets",
          "Conclude the company broke the law",
        ],
        1,
        "The claim needs evidence: which scopes, how much relies on offsets, and whether targets are audited. One advert is not proof of unlawful conduct.",
      ),
    },
    {
      title: "Inside Equitylabz · compare evidence",
      points: ["ETHI is not in the classroom trading universe; study it from the issuer's fact sheet."],
      layout: "guide",
      tiles: [
        { label: "Watchlist", value: "VAS sector exposure" },
        { label: "Radar", value: "ASX ETFs categories" },
        { label: "Ticker card", value: "Announcements, when supplied" },
        { label: "Order ticket", value: "Governance-aware thesis" },
      ],
    },
    {
      title: "Thesis lab · an ESG-aware thesis",
      points: ["Name the evidence and its limits. Values are personal; evidence is checkable."],
      kind: "reflect",
      thesis: {
        assets: ["VAS", "CSL", "WES"],
        postures: [
          "a Radar observation alongside audited governance and emissions disclosures",
          "a Radar observation with ESG data noted as unavailable",
        ],
        roles: [
          "an ESG-aware holding reviewed for greenwashing and governance risk",
          "a guaranteed ethical winner because of its label",
        ],
        validAssets: ["VAS", "CSL", "WES"],
        validRoles: ["an ESG-aware holding reviewed for greenwashing and governance risk"],
      },
    },
    {
      title: "Revision · E, S, G and evidence",
      points: ["Separate values, methods and verified facts."],
      layout: "summary",
      tiles: [
        { label: "E", value: "Scope 1/2/3 emissions" },
        { label: "S", value: "People and community" },
        { label: "G", value: "Independent boards, AGM voting" },
        { label: "Check", value: "Greenwashing red flags" },
      ],
    },
    {
      title: "Mastery · ESG and governance",
      points: ["Three questions · pass at 2/3 · 100 XP once."],
      kind: "mastery",
    },
    {
      title: "Simulator mission · broad vs screened",
      points: ["Compare methods, not just past returns."],
      kind: "mission",
      mission: {
        to: "/watchlist",
        steps: [
          "Open Watchlist and inspect VAS: what does it hold and how is it spread?",
          "Read ETHI's latest issuer fact sheet and list which sectors it excludes or underweights.",
          "Write how the sector weighting shift changes diversification and risk; avoid calling either fund 'better'.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Scope 1/2/3 relates mainly to…",
      ["board independence", "greenhouse gas emissions", "dividend payments"],
      1,
      "Scope 1 is direct emissions, Scope 2 purchased energy, Scope 3 the wider value chain.",
    ),
    q(
      "A screened ESG fund often differs from a broad index fund because it…",
      ["guarantees higher returns", "changes sector weights by excluding industries", "holds every ASX company"],
      1,
      "Exclusions shift sector exposure, which changes risk; they do not guarantee returns.",
    ),
    q(
      "Which is the strongest evidence against greenwashing?",
      ["A green logo", "Audited targets with a clear transition plan", "A celebrity endorsement"],
      1,
      "Specific, verifiable and audited information is stronger than branding.",
    ),
  ],
};
