export type Question = { prompt: string; options: string[]; answer: number; explanation: string };
export type Lesson = { outline: string[]; alignment: string[]; concepts: { title: string; example: string; detail: string; visual: "exchange" | "core" | "radar" }[]; questions: Question[] };
const alignment = ["ACARA v9 · Economics & Business · draft mapping", "QCAA · Economics / Business · draft mapping"];
export const LESSONS: Record<number, Lesson> = {
  1: {
    outline: ["Businesses raise capital", "Primary versus secondary markets", "Shareholders, risk and returns"], alignment,
    concepts: [
      { title: "A share is ownership", example: "BHP · resources", detail: "A BHP share represents a small ownership interest in the business—not ownership of a particular mine. Its value can rise or fall.", visual: "exchange" },
      { title: "Two markets, two purposes", example: "CBA · banking", detail: "When a company issues new shares, it can raise capital. When investors trade existing CBA shares on the ASX, money normally goes to the seller, not the bank.", visual: "exchange" },
      { title: "Different businesses, different risks", example: "CSL · health care", detail: "CSL develops medicines. BHP mines resources. CBA provides banking. Their earnings respond to different conditions; owning all three still does not remove market risk.", visual: "core" },
    ],
    questions: [
      { prompt: "What does owning a BHP share mean?", options: ["A small ownership interest in BHP", "A guaranteed interest payment", "Ownership of a specific mine"], answer: 0, explanation: "Shares are ownership interests. Neither returns nor dividends are guaranteed." },
      { prompt: "You buy existing CBA shares from another investor. Who normally receives the purchase money?", options: ["CBA", "The selling investor", "The Reserve Bank"], answer: 1, explanation: "This is a secondary-market trade. The seller receives the money; a new issue is different." },
      { prompt: "Why compare BHP, CBA and CSL?", options: ["They always move together", "They have no risk", "Their businesses face different economic drivers"], answer: 2, explanation: "Resources, banking and health care have different drivers. Diversification reduces some risks, not all risks." },
    ],
  },
  2: {
    outline: ["What an index ETF holds", "Core versus satellite allocations", "Diversification and concentration"], alignment,
    concepts: [
      { title: "One fund, many holdings", example: "VAS · Australian shares", detail: "VAS tracks a broad Australian share index. One unit provides exposure to many companies, including banks and resource businesses. The unit price can still fall.", visual: "core" },
      { title: "Build a core, investigate satellites", example: "$10,000 classroom portfolio", detail: "Our classroom target is at least $4,000 in eligible ETFs. Individual companies are satellites, with a 20% limit each. These are teaching guardrails, not personal investment advice.", visual: "core" },
      { title: "An ETF is not automatically balanced", example: "NDQ · Nasdaq 100", detail: "NDQ tracks the Nasdaq 100, with substantial technology and growth exposure. It adds overseas and currency exposure, but can overlap with other funds and remain concentrated.", visual: "radar" },
    ],
    questions: [
      { prompt: "What does a VAS unit provide exposure to?", options: ["Only one Australian company", "Many companies in an Australian index", "A guaranteed savings account"], answer: 1, explanation: "An index ETF holds a basket of assets. Diversification does not guarantee returns." },
      { prompt: "What is the classroom core target for a $10,000 portfolio?", options: ["$400", "$2,000", "$4,000 or more"], answer: 2, explanation: "The classroom target is 40% or more: $10,000 × 40% = $4,000." },
      { prompt: "Why examine NDQ's holdings before adding it?", options: ["Funds can overlap and have sector or currency concentration", "All ETFs have identical risk", "Foreign shares cannot lose value"], answer: 0, explanation: "A fund's name is not enough. Check underlying holdings, sectors, geography and currency exposure." },
    ],
  },
  5: {
    outline: ["Price change versus relative volume", "Read the four Radar quadrants", "Write and revisit an evidence-based thesis"], alignment,
    concepts: [
      { title: "Price shows the move", example: "BHP · illustrative +1.45%", detail: "A daily percentage change compares the close with the previous close. It describes what happened—not why it happened or what happens next.", visual: "radar" },
      { title: "Volume shows participation", example: "CBA · illustrative 0.8×", detail: "Relative volume compares shares traded with a recent average. 0.8× means below-average participation; 1.6× means above-average participation. Neither guarantees a future direction.", visual: "exchange" },
      { title: "A quadrant is a question, not a signal", example: "CSL · consolidation example", detail: "Falling price with lower relative volume sits in Orderly Consolidation. Ask what other evidence is needed. Even High-Conviction Expansion is not a recommendation to buy.", visual: "radar" },
    ],
    questions: [
      { prompt: "Price rises and relative volume is 1.6×. Which quadrant describes it?", options: ["Heavy Selling Pressure", "High-Conviction Expansion", "Orderly Consolidation"], answer: 1, explanation: "Rising price with above-average volume describes High-Conviction Expansion, without predicting the next move." },
      { prompt: "What does relative volume of 0.8× indicate?", options: ["Trading is below the comparison average", "The share will rise 80%", "80% of investors sold"], answer: 0, explanation: "0.8× is 80% of average volume. It does not reveal all investor motives." },
      { prompt: "Which thesis best separates observation from prediction?", options: ["BHP must rise tomorrow", "High volume means no risk", "BHP rose on above-average volume; I will compare resource-sector conditions before reviewing my hypothesis"], answer: 2, explanation: "A useful thesis records evidence, uncertainty and what you will review—not a guaranteed outcome." },
    ],
  },
};
export const OUTLINES: Record<number, string[]> = {
  3: ["Financial statements and cash flow", "Valuation ratios and their limitations", "Dividends and Australian franking credits"],
  4: ["Interest rates, inflation and exchange rates", "Economic drivers across sectors", "Compare sector rotation without forecasting"],
  6: ["Company and sector concentration", "Portfolio guardrails", "Evaluate diversification across overlapping funds"],
  7: ["Biases and herd behaviour", "Low-volume hype case study", "Recognise scams and verify sources"],
  8: ["Compound growth and uncertainty", "Superannuation contributions and fees", "Compare a 40-year saving scenario"],
  9: ["ESG measures and trade-offs", "Compare company disclosures", "Identify greenwashing and data limitations"],
  10: ["Business and finance careers", "Study pathways and transferable skills", "Reflect on your financial literacy journey"],
};