import { MODULE_KITS } from "./module-kits";
import { MODULES } from "./modules";
import { LESSONS, type Question } from "./demo-lessons";
export type DeckSlide = {
  title: string;
  points: string[];
  visual?: "exchange" | "ownership" | "risk";
  question?: Question;
  kind?: "coach" | "mastery" | "mission";
};
export type LessonDeck = {
  full: boolean;
  slides: DeckSlide[];
  mastery: Question[];
  coachPrompt: string;
};
export const DECK_ACTS = [
  "I · Hook & relevance",
  "II · Mechanics & evidence",
  "III · Risk & protection",
  "IV · Sandbox application",
  "V · Mastery & mission",
];
export function slideAct(index: number) {
  return index < 3 ? 0 : index < 7 ? 1 : index < 10 ? 2 : index < 12 ? 3 : 4;
}
const foundationSlides: DeckSlide[] = [
  {
    title: "Follow the money. Understand the market.",
    points: [
      "Explain how a company raises capital and how an investor becomes a part-owner.",
      "Distinguish a new share issue from trading existing shares.",
      "Success: draw the money flow and explain one risk without predicting a price.",
    ],
    visual: "ownership",
  },
  {
    title: "A school café wants to grow",
    points: [
      "Fictional case: a café needs $50,000 for equipment. Savings, a loan or selling ownership are different ways to fund it.",
      "A loan must be repaid under its terms. An equity investor shares ownership and bears business risk.",
      "Discuss: if you buy part of the café, what evidence would you want before explaining its prospects?",
    ],
  },
  {
    title: "A share is part-ownership—not a promise",
    points: [
      "Owning shares means owning a small interest in a company, not one particular machine or building.",
      "Possible outcomes include price gains, price losses and dividends. Dividends are not guaranteed.",
      "The ASX is an exchange where buyers and sellers trade; it does not guarantee company performance.",
    ],
    visual: "ownership",
  },
  {
    title: "Two markets. Two money flows.",
    points: [
      "Primary market: a company issues new shares; investors’ money goes to the company.",
      "Secondary market: investors trade existing shares; the buyer’s money normally goes to the selling investor.",
      "Trace the arrows. Which transaction actually provides new capital to the business?",
    ],
    visual: "exchange",
  },
  {
    title: "Australian case study: a new share issue",
    points: [
      "Fictional Brisbane company RiverTech issues 10,000 new shares at $5 each to fund equipment.",
      "Investors pay $50,000 to the company. They receive ownership interests and accept business risk.",
      "Before expenses, new capital raised is 10,000 × $5 = $50,000. This is not a price forecast.",
    ],
    visual: "exchange",
  },
  {
    title: "Australian case study: an existing ASX trade",
    points: [
      "In a fictional classroom example, an investor buys 10 existing BHP shares from another investor at $43.20.",
      "The $432 normally goes to the seller, not BHP. Fees are excluded in this example.",
      "The company still matters: earnings expectations and market conditions can affect what investors agree to pay.",
    ],
    visual: "exchange",
  },
  {
    title: "Quick check: who receives the money?",
    points: ["Choose once, read the explanation, then revise your mental model."],
  },
  {
    title: "Bias check: familiar does not mean safe",
    points: [
      "You recognise a brand and assume its shares are low risk. That is familiarity bias.",
      "Knowing a product is not the same as understanding debt, competition, earnings or the price paid.",
      "Write one question you would ask about an unfamiliar company—and ask it about the familiar company too.",
    ],
    visual: "risk",
  },
  {
    title: "Consumer protection: stop, check, question",
    points: [
      "ASIC regulates Australian financial markets and financial services; regulation is not a guarantee against loss.",
      "Use official company disclosures and ASIC’s Moneysmart resources to understand risks and scam warnings.",
      "Promises of guaranteed returns or pressure to act urgently deserve scrutiny. This lesson is not ASIC-endorsed.",
    ],
  },
  {
    title: "Scenario dilemma: a viral “guaranteed winner”",
    points: [
      "A video says an ASX company is guaranteed to rise tomorrow. A friend says you must act now.",
      "What would a disciplined analyst do before making any classroom explanation?",
    ],
  },
  {
    title: "Apply it in the $10,000 virtual sandbox",
    points: [
      "Add three company examples from different sectors to your Watchlist and explain one risk for each.",
      "Radar shows sample price change and relative volume. Quadrants describe observations, never predictions.",
      "Virtual orders require a thesis, are checked against a 20% company cap and fill at the next simulated close. ETFs have a 40% core target.",
    ],
    visual: "risk",
  },
  {
    title: "Ask the Simulation Coach",
    points: [
      "Ask the tutor to help distinguish primary and secondary markets using the café example.",
      "Challenge your reasoning: who receives the money, who bears risk, and what evidence is missing?",
    ],
    kind: "coach",
  },
  {
    title: "Your three-line market cheat sheet",
    points: [
      "Share = part-ownership with uncertain outcomes.",
      "New issue = capital to company; existing trade = money to seller.",
      "Evidence before explanation: regulation and diversification do not remove every risk.",
    ],
    visual: "exchange",
  },
  {
    title: "Mastery check: explain, don’t guess",
    points: [
      "Three questions · pass with at least 2/3 · +100 demo XP once for this module.",
      "Best attempts update your Equitylabz learning record; this is not an issued university credential.",
    ],
    kind: "mastery",
  },
  {
    title: "Mission: three companies, three risk questions",
    points: [
      "Add three ASX company examples—not ETFs—to your Watchlist.",
      "For each, write a sector and a risk question in your learning reflection.",
      "Return to explain why watching a company is not the same as recommending it.",
    ],
    kind: "mission",
  },
];
const dilemma: Question = {
  prompt: "What is the most disciplined response to a guaranteed-return claim?",
  options: [
    "Follow the crowd quickly",
    "Check independent evidence and explain uncertainty",
    "Treat a Radar quadrant as a prediction",
  ],
  answer: 1,
  explanation:
    "Independent evidence and uncertainty belong in a careful explanation. Neither hype nor a quadrant guarantees an outcome.",
};
export const LESSON_DECKS: Record<number, LessonDeck> = Object.fromEntries(
  MODULES.map((module) => {
    const kit = MODULE_KITS[module.n];
    if (!kit) throw new Error("Missing teaching kit");
    const quick = kit.assessment[0];
    if (!quick) throw new Error("Missing quick check");
    const mastery = LESSONS[module.n]?.questions ?? kit.assessment.slice(1, 4);
    const coachPrompt = `Explain this classroom scenario: Module ${module.n} — ${module.title}. ${kit.objectives[0] ?? ""}. Ask me to justify my evidence in the virtual sandbox.`;
    if (module.n === 1)
      return [
        module.n,
        {
          full: true,
          slides: foundationSlides.map((s, i) =>
            i === 6 ? { ...s, question: quick } : i === 9 ? { ...s, question: dilemma } : s,
          ),
          mastery,
          coachPrompt,
        },
      ];
    const base = kit.slides;
    const slides: DeckSlide[] = [
      { title: module.title, points: kit.objectives },
      {
        title: "Why this matters to Australian teenagers",
        points: [
          kit.activity.title,
          kit.activity.steps[0] ?? "",
          "Connect a classroom decision to a real question without providing personal advice.",
        ],
      },
      { title: "The concept in plain English", points: base[0]?.points ?? kit.objectives },
      {
        title: "Visual framework · expansion draft",
        points: base[1]?.points ?? kit.objectives,
        visual: module.n === 2 || module.n === 6 ? "risk" : "ownership",
      },
      {
        title: "Australian case study 1 · expansion draft",
        points: [
          kit.activity.steps[1] ?? kit.activity.title,
          "Identify the assumptions and what evidence you still need.",
        ],
      },
      {
        title: "Australian case study 2 · expansion draft",
        points: base[2]?.points ?? kit.misconceptions,
      },
      {
        title: "Quick check",
        points: ["Test your understanding before moving on."],
        question: quick,
      },
      { title: "Bias and common misconceptions", points: kit.misconceptions },
      {
        title: "Consumer protection lens · expansion draft",
        points: [
          "Use official disclosures and independent evidence, not guaranteed-return claims.",
          "ASIC regulation does not remove investment risk. Educational simulation only; no regulatory endorsement.",
        ],
      },
      {
        title: "Scenario dilemma",
        points: [
          "A classmate treats an attractive example as a guaranteed outcome. How should you respond?",
        ],
        question: dilemma,
      },
      {
        title: "Apply the concept in the sandbox",
        points: [
          module.mission,
          "Virtual $10k only · company cap 20% · ETF core target ≥40% · next-close fills.",
        ],
      },
      {
        title: "Ask the Simulation Coach",
        points: [kit.objectives[0] ?? "", "Explain your evidence and identify uncertainty."],
        kind: "coach",
      },
      { title: "Revision cheat sheet", points: kit.objectives },
      {
        title: "Three-question mastery check",
        points: [
          "Pass at 2/3 · +100 demo XP once per module · best attempts count.",
          "Learning record only—not an issued credential.",
        ],
        kind: "mastery",
      },
      {
        title: "Coupled simulator mission",
        points: [
          module.mission,
          "Discuss your evidence with your teacher. Some missions need a classroom activity, not a trade.",
        ],
        kind: "mission",
      },
    ];
    return [module.n, { full: false, slides, mastery, coachPrompt }];
  }),
);
