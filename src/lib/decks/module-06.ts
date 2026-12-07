import { question as q, type LessonDeck } from "./types";
export const module06: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · review the reasoning, not the ego",
      points: ["Spot biases and build a repeatable evidence-review habit."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Recognise common biases" },
        { label: "02", value: "Define review criteria" },
        { label: "03", value: "Reflect on two positions" },
      ],
    },
    {
      title: "A gain and loss can feel unequal",
      points: [
        "Prospect theory describes asymmetric responses to gains and losses. About 2× is a teaching illustration—not a measurement of your emotions.",
      ],
      layout: "grid",
      tiles: [
        { label: "FOMO", value: "Urgency to join in" },
        { label: "Loss aversion", value: "Losses can weigh more" },
        { label: "Anchoring", value: "Fixating on entry price" },
        { label: "Confirmation bias", value: "Seeking only support" },
      ],
    },
    {
      title: "Fast impulse versus deliberate analysis",
      points: [
        "Fast thinking is useful but can mislead. Slower reasoning still needs good evidence and honest uncertainty.",
      ],
      layout: "comparison",
      tiles: [
        { label: "System 1", value: "React to the feeling", detail: "Hype, fear or familiarity" },
        {
          label: "System 2",
          value: "Check the process",
          detail: "Sources, alternatives and review criteria",
        },
      ],
    },
    {
      title: "Loss aversion · an illustrative asymmetry",
      points: [
        "Hypothetical −10% loss and +10% gain: discomfort is drawn at twice the intensity. This is a model, not a universal psychological constant.",
      ],
      chart: {
        type: "bars",
        label: "Illustrative emotional response—not student data",
        unit: "relative units",
        data: [
          { label: "Joy at +10%", value: 1 },
          { label: "Pain at −10%", value: 2 },
        ],
      },
      sources: [
        {
          label: "Loss aversion research · 2024 meta-analysis",
          url: "https://www.aeaweb.org/articles?id=10.1257%2Fjel.20221698",
        },
      ],
    },
    {
      title: "Emotion is not a quadrant cycle",
      points: [
        "Market moods do not follow a guaranteed sequence. The same emotion can appear in any Radar quadrant; review observed evidence independently.",
      ],
      layout: "flow",
      tiles: [
        { label: "Notice", value: "Excitement or fear" },
        { label: "Separate", value: "Feeling ≠ observation" },
        { label: "Review", value: "Evidence and uncertainty" },
      ],
    },
    {
      title: "One sentence · thesis or excuse?",
      points: ["A useful thesis says what you saw and what would challenge it."],
      layout: "comparison",
      tiles: [
        { label: "Weak excuse", value: "It has to recover" },
        {
          label: "Evidence thesis",
          value: "Observed volume rose; check disclosures and review after three closes",
        },
      ],
    },
    {
      title: "Quick check · winners sold, losers kept",
      points: ["Recognise the pattern without judging the person."],
      question: q(
        "Selling winners quickly but clinging to losing positions illustrates…",
        ["Diversification", "Guaranteed rational trading", "The disposition effect"],
        2,
        "The disposition effect describes a tendency to realise gains readily while delaying losses. Review the evidence rather than using a gain or loss as the sole decision rule.",
      ),
    },
    {
      title: "The beginner trap · protecting the old story",
      points: ["A change in evidence is a reason to review—not a personal failure."],
      layout: "trap",
      tiles: [
        {
          label: "Impulse",
          value: "I must get back to entry",
          detail: "Anchors to a past transaction",
        },
        {
          label: "Analysis",
          value: "Would I justify this today?",
          detail: "Tests the thesis against new evidence",
        },
      ],
    },
    {
      title: "A profit does not verify your reasoning",
      points: [
        "Record sources, uncertainty and alternative explanations. Simulated P&L excludes some real-world costs and does not establish personal investment skill.",
      ],
      layout: "grid",
      tiles: [
        { label: "Outcome", value: "P&L %" },
        { label: "Process", value: "Evidence and review" },
      ],
    },
    {
      title: "Analyst dilemma · −9% after a downgrade",
      points: [
        "Hypothetical holding moves into Heavy Selling Pressure after an earnings downgrade.",
      ],
      question: q(
        "Which response best resists anchoring?",
        [
          "Review the downgrade against pre-written thesis criteria and portfolio risk",
          "Wait solely until the price returns to entry",
          "Dismiss every negative disclosure",
        ],
        0,
        "Assess the new evidence and what would invalidate the thesis. This does not prescribe buying, selling or holding; it improves the review process.",
      ),
    },
    {
      title: "Inside Equitylabz · the reflection loop",
      points: [
        "Journal entry observations and current observations may use different sources. Label both; formal then/now review opens after three simulated closes.",
      ],
      layout: "flow",
      tiles: [
        { label: "Entry", value: "Quadrant + thesis" },
        { label: "Now", value: "Current quadrant / source" },
        { label: "Reflection", value: "Evidence held or changed" },
      ],
    },
    {
      title: "Thesis lab · define what would change your mind",
      points: ["Choose an objective review condition, not a desired price or a promise."],
      kind: "reflect",
      thesis: {
        assets: ["CSL", "BHP", "WES"],
        postures: [
          "Heavy Selling Pressure after a hypothetical downgrade",
          "Steady Uptrend with an explicit coverage caveat",
        ],
        roles: [
          "reviewing if verified earnings evidence weakens, within three closes",
          "holding until entry price returns regardless of evidence",
        ],
        validAssets: ["CSL", "BHP", "WES"],
        validRoles: ["reviewing if verified earnings evidence weakens, within three closes"],
      },
    },
    {
      title: "Revision · bias, evidence, review",
      points: ["Keep the process repeatable even when outcomes disappoint."],
      layout: "summary",
      tiles: [
        { label: "Notice", value: "FOMO, anchoring, loss aversion" },
        { label: "Test", value: "Contradictory evidence" },
        { label: "Record", value: "What changed and why" },
      ],
    },
    {
      title: "Mastery · identify the bias",
      points: [
        "Three questions · pass at 2/3 · 100 XP once. A profitable simulation alone is not evidence of sound reasoning.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · reflect on two positions",
      points: [
        "Use filled practice orders if available. Without positions, record the review plan first; do not trade merely to finish a lesson.",
      ],
      kind: "mission",
      mission: {
        to: "/portfolio",
        steps: [
          "Expand Thesis Journal & post-trade reflections in Portfolio.",
          "Compare Entry quadrant / thesis and Current quadrant for two filled positions, checking sources.",
          "Write Post-trade reflection notes explaining evidence, uncertainty and what would change your mind.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Ignoring evidence against your preferred company is…",
      ["Confirmation bias", "Sector balance", "Tax imputation"],
      0,
      "Confirmation bias favours supporting information while discounting contrary evidence.",
    ),
    q(
      "Selling winners early and clinging to losers is…",
      ["A risk-free method", "The disposition effect", "A market quadrant"],
      1,
      "The disposition effect concerns how gains and losses influence realisation decisions.",
    ),
    q(
      "The strongest review criterion is…",
      [
        "My friend expects a rebound",
        "I need to break even",
        "Verified earnings evidence changed; reassess the original thesis",
      ],
      2,
      "An evidence-based criterion challenges the thesis without anchoring to entry price.",
    ),
  ],
};
