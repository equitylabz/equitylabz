import { question as q, type LessonDeck } from "./types";
export const module07: LessonDeck = {
  full: true,
  slides: [
    {
      title: "Mission brief · verify before amplifying",
      points: [
        "Distinguish educational information from influence, check sources and protect personal information.",
      ],
      layout: "outcomes",
      tiles: [
        { label: "01", value: "Understand licensing context" },
        { label: "02", value: "Spot scam pressure" },
        { label: "03", value: "Write a source-grounded thesis" },
      ],
    },
    {
      title: "Finfluencers · an Australian survey snapshot",
      points: [
        "ASIC's 2021 survey of 18–21-year-olds: 33% followed a financial influencer. This historical adult-youth result is not a current school-student statistic.",
      ],
      layout: "grid",
      tiles: [
        { label: "2021 survey", value: "33% aged 18–21" },
        { label: "Pressure", value: "Urgency in group chats" },
        { label: "Evidence", value: "Screenshots can be fabricated" },
        { label: "Response", value: "Pause and verify" },
      ],
      sources: [
        {
          label: "ASIC · 2022 release reporting the 2021 survey",
          url: "https://www.asic.gov.au/about-asic/news-centre/find-a-media-release/2022-releases/22-054mr-asic-issues-information-for-social-media-influencers-and-licensees",
        },
      ],
    },
    {
      title: "Advice versus factual education",
      points: [
        "General advice can also require licensing. Calling content education does not determine its legal status; substance and context matter.",
      ],
      layout: "comparison",
      tiles: [
        { label: "Personal advice", value: "Considers personal circumstances" },
        { label: "Factual education", value: "Explains concepts without recommendations" },
      ],
    },
    {
      title: "Pump-and-dump · a fictional pattern",
      points: [
        "Illustrative hype, price spike and reversal. A chart alone cannot prove manipulation; investigate promotion, source quality and disclosures.",
      ],
      chart: {
        type: "line",
        label: "Fictional price path—not an actual company allegation",
        unit: "indexed price",
        data: [
          { label: "Before", value: 100 },
          { label: "Promotion", value: 110 },
          { label: "Spike", value: 160 },
          { label: "Reversal", value: 105 },
          { label: "After", value: 85 },
        ],
      },
      tiles: [{ label: "Volume scenario", value: "Low → 2.4× → low" }],
    },
    {
      title: "Protection has different layers",
      points: [
        "Regulation and disclosures support integrity, not guaranteed returns. Pseudonyms reduce exposure; Equitylabz does not claim verified ST4S certification or zero personal data.",
      ],
      layout: "summary",
      tiles: [
        { label: "ASIC", value: "Financial-services regulation" },
        { label: "ASX disclosure", value: "Company information duties" },
        { label: "Student privacy", value: "Do not share private details" },
      ],
    },
    {
      title: "Four checks before trusting a claim",
      points: ["Use independent sources, not links supplied by a promoter."],
      layout: "grid",
      tiles: [
        { label: "01 · Identity", value: "Verify the publisher" },
        { label: "02 · Licence", value: "Check official registers where relevant" },
        { label: "03 · Disclosure", value: "Read original dated evidence" },
        { label: "04 · Pressure", value: "Question guarantees and urgency" },
      ],
    },
    {
      title: "Quick check · a timed buy recommendation",
      points: ["Do not give a blanket legal verdict from one sentence."],
      question: q(
        "A promoter says 'Buy XYZ before 2pm!' What should you recognise?",
        [
          "All posts are automatically unlawful",
          "It is always factual education",
          "It may be financial product advice; licensing and misleading-conduct rules depend on context",
        ],
        2,
        "ASIC INFO 269 distinguishes factual information from recommendations intended to influence. Carrying on a financial-services business generally requires authorisation unless an exemption applies.",
      ),
    },
    {
      title: "The beginner trap · a disclaimer makes it safe",
      points: [
        "A 'not financial advice' label does not change the substance of a recommendation or verify a promoter.",
      ],
      layout: "trap",
      tiles: [
        {
          label: "Impulse",
          value: "The disclaimer protects everyone",
          detail: "Ignores claims and incentives",
        },
        {
          label: "Analysis",
          value: "Check substance and source",
          detail: "Asks who benefits and what is verified",
        },
      ],
    },
    {
      title: "ASIC INFO 269 · context matters",
      points: [
        "Section 911A generally requires a licence for a financial-services business unless authorised or exempt. Misleading conduct rules also matter. This lesson is not a legal assessment of a particular post.",
      ],
      sources: [
        {
          label: "ASIC · INFO 269",
          url: "https://www.asic.gov.au/regulatory-resources/financial-services/giving-financial-product-advice/discussing-financial-products-and-services-online",
        },
      ],
    },
    {
      title: "Analyst dilemma · Discord gain screenshots",
      points: [
        "A channel promises profits, posts unverifiable gains and demands urgent market-open buys.",
      ],
      question: q(
        "Which set identifies three red flags?",
        [
          "Guaranteed returns, unverifiable screenshots and urgent buying pressure",
          "Official date, independent source and disclosed risk",
          "The existence of a ticker, a chart and an exchange",
        ],
        0,
        "Guarantees, unverifiable success claims and pressure are reasons to pause. Verify independently, avoid sharing access or personal details and discuss safe reporting.",
      ),
    },
    {
      title: "Inside Equitylabz · inspect the evidence",
      points: [
        "Morning Pulse belongs on Get Started and Portfolio, not Radar. Company cards label missing headlines or announcements unavailable.",
      ],
      layout: "guide",
      tiles: [
        { label: "Portfolio", value: "Morning Market Pulse" },
        { label: "Ticker evidence", value: "News & company announcements" },
        { label: "Provenance", value: "Source and publication date" },
        { label: "Order ticket", value: "Reasoning, not a recommendation" },
      ],
    },
    {
      title: "Thesis lab · ground the claim in sources",
      points: [
        "Distinguish a verified disclosure from a fictional scenario. Do not invent headlines or private company information.",
      ],
      kind: "reflect",
      thesis: {
        assets: ["CBA", "WOW", "WES"],
        postures: [
          "a supplied Radar observation with a dated official disclosure",
          "a Radar observation with missing announcements explicitly noted",
        ],
        roles: [
          "source-checked research with uncertainty and no personal recommendation",
          "promoting an urgent guaranteed buy to classmates",
        ],
        validAssets: ["CBA", "WOW", "WES"],
        validRoles: ["source-checked research with uncertainty and no personal recommendation"],
      },
    },
    {
      title: "Revision · sources, substance and privacy",
      points: ["Trust a repeatable verification process, not a promise."],
      layout: "summary",
      tiles: [
        { label: "Sources", value: "Original evidence and dates" },
        { label: "Substance", value: "Influence and licensing context" },
        { label: "Privacy", value: "No private details in theses" },
      ],
    },
    {
      title: "Mastery · question the claim",
      points: [
        "Three questions · pass at 2/3 · 100 XP once. No regulatory endorsement or issued credential is implied.",
      ],
      kind: "mastery",
    },
    {
      title: "Simulator mission · write an evidence-clean thesis",
      points: [
        "If evidence is missing, say so. A missing headline is not permission to invent one.",
      ],
      kind: "mission",
      mission: {
        to: "/portfolio",
        steps: [
          "Read Morning Market Pulse on Portfolio and note its date and source.",
          "Inspect an available company in Watchlist or Radar; check News & company announcements.",
          "Record a source-grounded practice thesis with uncertainty and no private details; do not turn it into a personal recommendation.",
        ],
      },
    },
  ],
  mastery: [
    q(
      "Calling a post 'education' means…",
      [
        "its substance still determines whether it is advice",
        "licensing never matters",
        "guarantees become lawful",
      ],
      0,
      "Labels and disclaimers do not determine the legal character of content.",
    ),
    q(
      "Which evidence should you prefer?",
      [
        "A cropped gain screenshot",
        "A dated original disclosure from an independently checked source",
        "An urgent anonymous claim",
      ],
      1,
      "Original attributable sources are stronger than unverifiable promotions.",
    ),
    q(
      "Does this app claim verified ST4S certification or zero personal data?",
      [
        "Yes, automatically",
        "Only after a profitable trade",
        "No; do not include private details in learning notes",
      ],
      2,
      "Pseudonyms are a privacy measure, not certification or proof of zero personal data.",
    ),
  ],
};
