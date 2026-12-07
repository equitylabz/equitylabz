import { question as q, type LessonDeck } from "./types";
export const module04: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · read the Radar, question the story",
      points: ["Separate price direction, participation and interpretation."],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Classify four quadrants" },
        { label: "02", value: "Compare dated timeframes" },
        { label: "03", value: "Inspect before saving" },
      ],
    },
    {
      title: "Daily noise versus a wider window",
      points: [
        "Illustrative moves for one ticker can tell different stories. A longer window is context, not proof of conviction.",
      ],
      layout: "grid",
      tiles: [
        { label: "1D", value: "+6.5% spike" },
        { label: "1W", value: "−2.0%" },
        { label: "1M", value: "−14.0%" },
        { label: "1Y", value: "−14.0%" },
      ],
    },
    {
      title: "Two axes · two different questions",
      points: [
        "Price records direction. Relative volume compares participation with a baseline; it cannot identify traders or motives.",
      ],
      layout: "comparison",
      tiles: [
        { label: "Y-axis", value: "Δ Price %", detail: "Rise or fall over the selected window" },
        { label: "X-axis", value: "RelVol (×)", detail: "Below, at or above usual volume" },
      ],
    },
    {
      title: "Four quadrants · observations, not signals",
      points: [
        "Steady Uptrend means rising price with quieter volume. It does not establish institutional buying, future compounding or safety.",
      ],
      diagram: "radar",
    },
    {
      title: "Timeframe alignment · check the coverage",
      points: [
        "Hypothetical example. Connected longer-window prices use last-close volume; missing historical volume cannot establish sustained conviction.",
      ],
      table: {
        caption: "Illustrative CSL window comparison—not observed data",
        columns: ["Window", "Price Δ%", "Volume evidence"],
        rows: [
          ["1D", "+2.0%", "0.8× last close"],
          ["1W", "+3.0%", "Window volume unavailable"],
          ["1M", "+5.0%", "Window volume unavailable"],
          ["1Y", "+8.0%", "Window volume unavailable"],
        ],
      },
    },
    {
      title: "Bubble size · what this app actually shows",
      points: [
        "Bubbles scale with absolute selected-window percentage movement. Equal rises and falls have equal size; readable minima keep tickers visible. MCap, weight and volume describe different things.",
      ],
      layout: "grid",
      tiles: [
        { label: "Size here", value: "|Δ Price %|" },
        { label: "MCap", value: "Company equity value" },
        { label: "Portfolio weight", value: "Your exposure share" },
        { label: "RelVol", value: "Participation comparison" },
      ],
    },
    {
      title: "Quick check · quiet or busy?",
      points: ["A quadrant describes evidence, not an instruction."],
      question: q(
        "Price rises 1.2% with relative volume 0.7×. Which label fits?",
        ["High-Conviction Expansion", "Steady Uptrend", "Heavy Selling Pressure"],
        1,
        "Rising price with below-usual participation is Steady Uptrend. At-or-above-usual participation would place a rise in Expansion; neither identifies institutional buying.",
      ),
    },
    {
      title: "The beginner trap · a green bubble is not a thesis",
      points: [
        "Colour helps classify an observation. It cannot replace disclosures, risk analysis or review.",
      ],
      layout: "trap",
      tiles: [
        {
          label: "Impulse",
          value: "Green means buy",
          detail: "Turns a description into a forecast",
        },
        {
          label: "Analysis",
          value: "What supports the move?",
          detail: "Checks timeframe and missing evidence",
        },
      ],
    },
    {
      title: "Market integrity · verify the rumour",
      points: [
        "Check dated company disclosures and attributable sources. A rumour or missing headline is not verified evidence. ASIC regulation does not guarantee returns.",
      ],
      layout: "grid",
      tiles: [
        { label: "Source", value: "Who published it?" },
        { label: "Coverage", value: "What is unavailable?" },
      ],
    },
    {
      title: "Analyst dilemma · +6.5% today, −14% wider",
      points: ["Illustrative rumour spike: 2.4× daily volume, while 1M and 1Y remain −14%."],
      question: q(
        "Which response best preserves disciplined reasoning?",
        [
          "Buy because the daily bubble is green",
          "Ignore the wider decline",
          "Verify the rumour and compare dated windows before revising the thesis",
        ],
        2,
        "A one-day spike can coexist with a wider decline. Verify disclosures, identify the volume baseline and document uncertainty rather than treating alignment as a forecast.",
      ),
    },
    {
      title: "Inside Equitylabz · inspect the ticker card",
      points: [
        "Open a bubble to review its observations, history and available evidence. Replay prices never become an order's price context.",
      ],
      layout: "guide",
      tiles: [
        { label: "Radar timeframe", value: "1D | 1W | 1M | 1Y" },
        { label: "Quadrant filters", value: "Steady Uptrend" },
        { label: "Ticker actions", value: "Add to Watchlist / Compare" },
        { label: "Order handoff", value: "Add to Portfolio" },
      ],
    },
    {
      title: "Thesis lab · observation with a review plan",
      points: [
        "Use a hypothetical CSL or WES observation. Do not claim unseen multi-week volume or institutional motives.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["CSL", "WES", "A guaranteed winner"],
        postures: [
          "Steady Uptrend across 1W and 1M, with volume coverage checked",
          "High-Conviction Expansion in a supplied window",
        ],
        roles: [
          "a monitored company position within the 20% cap",
          "an all-in institutional-compounding certainty",
        ],
        validAssets: ["CSL", "WES"],
        validRoles: ["a monitored company position within the 20% cap"],
      },
    },
    {
      title: "Revision · direction, participation, uncertainty",
      points: ["A label organises evidence; it does not supply missing evidence."],
      layout: "summary",
      tiles: [
        { label: "Direction", value: "Δ Price %" },
        { label: "Participation", value: "RelVol versus baseline" },
        { label: "Review", value: "Source, date and missing coverage" },
      ],
    },
    {
      title: "Mastery · classify without predicting",
      points: [
        "Three questions · pass at 2/3 · 100 XP once. Best attempts retain the existing learning identity.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · inspect and save",
      points: [
        "Use available dated data; choose 1D if the connected 1M history is unavailable. No size-selector step is required.",
      ],
      kind: "mission",
      mission: {
        to: "/radar",
        steps: [
          "Select 1M and filter Steady Uptrend; note any history or volume gaps.",
          "Inspect a supplied bubble, price movement size and ticker evidence; compare another company.",
          "Use Add to Watchlist and record one question to revisit after three closes.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Steady Uptrend describes…",
      [
        "Price rising with quieter relative volume",
        "Guaranteed institutional accumulation",
        "Price falling on busy volume",
      ],
      0,
      "It records the price/participation combination, not buyer identities or future returns.",
    ),
    q(
      "Connected 1M price with only last-close volume means…",
      [
        "Historical volume is verified",
        "Multi-week conviction cannot be established from volume",
        "Every week had identical participation",
      ],
      1,
      "Last-close volume does not describe every day in the price window.",
    ),
    q(
      "Current Radar bubble sizes reflect…",
      ["Verified market cap", "Your portfolio weight", "Absolute window price movement"],
      2,
      "Sizing is based on absolute percentage movement, with a readable minimum.",
    ),
  ],
};
