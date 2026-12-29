import type { Question } from "./demo-lessons";

/** ACARA v9 Economics and Business content descriptions used in the draft mappings. */
export const ACARA_V9: Record<string, string> = {
  AC9HE9K01:
    "The role of Australia's financial sector and its effect on economic decision-making by individuals, businesses and global markets",
  AC9HE9K02: "The interdependence of participants in the global market",
  AC9HE9K04: "Why businesses seek to create and maintain a competitive advantage",
  AC9HE9K05: "How individuals and businesses manage consumer and financial risks and rewards",
  AC9HE10K01: "How and why economic indicators influence economic decision-making",
  AC9HE10K04:
    "The importance of Australia's superannuation system and its effect on consumer and financial decision-making",
  AC9HE10K05:
    "Factors that influence major consumer and financial decisions and their short- and long-term effects",
  AC9HE9S02: "Locate, select and analyse information and data from a range of sources",
  AC9HE10S03: "Interpret and analyse information and data to evaluate trends and cause-and-effect relationships",
  AC9HE10S04: "Develop an evidence-based response to an economic and business issue and evaluate it using criteria",
};

export type Slide = { title: string; points: string[] };
export type ModuleKit = {
  minutes: number;
  objectives: string[];
  acara: string[];
  guide: { phase: string; minutes: number; teacher: string }[];
  misconceptions: string[];
  differentiation: string;
  slides: Slide[];
  activity: { title: string; steps: string[]; product: string };
  assessment: Question[];
};
export const PASS_MARK = 4;

const q = (prompt: string, options: string[], answer: number, explanation: string): Question => ({
  prompt,
  options,
  answer,
  explanation,
});

const LEGACY_MODULE_KITS: Record<number, ModuleKit> = {
  1: {
    minutes: 60,
    objectives: [
      "Explain how companies raise capital by issuing shares",
      "Distinguish primary from secondary market trades",
      "Describe the risks and possible rewards of share ownership",
    ],
    acara: ["AC9HE9K01", "AC9HE9K05", "AC9HE9S02"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Ask: if a café needs $50,000 to expand, where could the money come from? List loans, savings and selling part-ownership." },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–4. Model the difference between a new share issue and an existing ASX trade with the buyer–seller diagram." },
      { phase: "Activity", minutes: 25, teacher: "Run the 'Follow the money' card sort, then students add three ASX companies from different sectors to their Watchlist." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Students complete the five-question check. Discuss question 3 if fewer than 70% answer correctly." },
    ],
    misconceptions: [
      "Buying shares on the ASX always gives money to the company — usually it goes to the seller.",
      "A share is a claim on a specific asset — it is a part-ownership of the whole business.",
    ],
    differentiation: "Support: provide the trade-flow diagram pre-labelled. Extension: research a recent ASX listing and explain why the company raised capital.",
    slides: [
      { title: "Why businesses need capital", points: ["Growth costs money before it earns money", "Options: savings, borrowing or selling ownership"] },
      { title: "What is a share?", points: ["A small part-ownership of a company", "Value can rise or fall; dividends are not guaranteed"] },
      { title: "Primary market", points: ["The company issues new shares", "Money raised goes to the company"] },
      { title: "Secondary market (ASX trading)", points: ["Investors trade existing shares with each other", "Money goes to the selling investor"] },
      { title: "Risk and reward", points: ["Different sectors face different conditions", "Owning several companies reduces some risks, not all"] },
    ],
    activity: {
      title: "Follow the money",
      steps: [
        "Sort six scenario cards into 'primary market' or 'secondary market'.",
        "For each card, draw an arrow showing who receives the money.",
        "Add three companies from different sectors to your Watchlist and note one risk for each.",
      ],
      product: "Completed card sort and a three-company Watchlist with risk notes",
    },
    assessment: [
      q("A company issues new shares to investors. Where does the money go?", ["To the company", "To the ASX", "To existing shareholders"], 0, "A new issue is a primary-market transaction, so the company receives the capital."),
      q("You buy existing shares on the ASX. Who normally receives your money?", ["The company", "The selling investor", "The government"], 1, "Secondary-market trades transfer existing shares between investors."),
      q("What does owning one share represent?", ["A loan to the company", "A small part-ownership of the business", "A guaranteed dividend"], 1, "Shares are ownership interests; dividends depend on company decisions and results."),
      q("Why might a share price fall?", ["Prices can only rise over time", "Investors' expectations about the business change", "The ASX sets prices each morning"], 1, "Prices reflect what buyers and sellers agree to, which changes with expectations and conditions."),
      q("Holding shares in banking, mining and health care companies…", ["removes all risk", "reduces some company-specific risks", "guarantees a return"], 1, "Diversification can reduce company-specific risk but not market-wide risk."),
    ],
  },
  2: {
    minutes: 60,
    objectives: [
      "Describe what an index ETF holds",
      "Explain a core–satellite portfolio structure",
      "Identify concentration and overlap risks in funds",
    ],
    acara: ["AC9HE9K01", "AC9HE9K05", "AC9HE10K05"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Show a fruit-salad analogy: one bowl, many fruits. Ask what happens if one fruit is bad." },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–4 to explain index ETFs and the classroom 40% core target." },
      { phase: "Activity", minutes: 25, teacher: "Students design a $10,000 core–satellite plan, then practise holding $4,000 or more in ETFs in the simulator." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check, then pairs explain why an ETF can still fall in value." },
    ],
    misconceptions: [
      "An ETF cannot lose money — its unit price follows the assets it holds.",
      "Two ETFs always mean twice the diversification — holdings can overlap.",
    ],
    differentiation: "Support: provide a partially completed allocation table. Extension: compare the top holdings of two ETFs and identify overlap.",
    slides: [
      { title: "One fund, many companies", points: ["An index ETF tracks a basket of assets", "One unit gives exposure to many holdings"] },
      { title: "The core", points: ["Broad, diversified funds", "Classroom target: 40% or more of the portfolio"] },
      { title: "Satellites", points: ["Individual companies you research", "Classroom cap: 20% per company"] },
      { title: "Hidden concentration", points: ["Some ETFs focus on one sector or country", "Check holdings, sectors and currency"] },
      { title: "Guardrails, not advice", points: ["These are teaching rules", "Real decisions depend on personal circumstances"] },
    ],
    activity: {
      title: "Build a $10,000 core–satellite plan",
      steps: [
        "Allocate $10,000 across at least one ETF and up to three companies.",
        "Check the plan meets the 40% core target and 20% company cap.",
        "Place practice orders and confirm the core mission in your Portfolio.",
      ],
      product: "Allocation table and a simulator portfolio meeting the guardrails",
    },
    assessment: [
      q("What does one unit of a broad index ETF provide?", ["Exposure to one company", "Exposure to many companies in an index", "A fixed interest rate"], 1, "Index ETFs hold a basket of assets that follow an index."),
      q("In the classroom rules, what is the minimum core on $10,000?", ["$1,000", "$4,000", "$8,000"], 1, "40% × $10,000 = $4,000."),
      q("What is the maximum classroom weight for one company?", ["5%", "20%", "50%"], 1, "The classroom cap is 20% per individual company."),
      q("Why check an ETF's holdings before buying?", ["All ETFs are identical", "It may be concentrated in a sector or overlap other funds", "Holdings never change"], 1, "Fund names can hide sector, country or currency concentration."),
      q("Can an ETF's unit price fall?", ["No, it is guaranteed", "Yes, if the assets it holds fall", "Only on weekends"], 1, "ETF prices follow the value of their underlying holdings."),
    ],
  },
  3: {
    minutes: 70,
    objectives: [
      "Read key items from a simplified income statement and cash flow",
      "Calculate and interpret P/E ratio and dividend yield",
      "Explain how franking credits work in Australia",
    ],
    acara: ["AC9HE9K04", "AC9HE9K05", "AC9HE10S03"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Ask: would you buy a lemonade stand for $100 if it earns $10 a year? What about $500?" },
      { phase: "Explicit teaching", minutes: 20, teacher: "Use slides 1–5. Work through one P/E and one dividend yield calculation on the board." },
      { phase: "Activity", minutes: 30, teacher: "Students complete the two-company comparison card using fictional figures, then discuss limitations." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check. Re-teach the yield formula if needed." },
    ],
    misconceptions: [
      "A low P/E always means a bargain — it can reflect lower expected growth or higher risk.",
      "A high dividend yield is always good — a falling price can push yield up.",
    ],
    differentiation: "Support: provide a formula card and calculator. Extension: explain why a company might pay no dividend.",
    slides: [
      { title: "Revenue, profit and cash", points: ["Revenue is sales; profit is what remains after costs", "Cash flow shows money actually received and spent"] },
      { title: "Price-to-earnings (P/E)", points: ["P/E = share price ÷ earnings per share", "Shows how much investors pay for each $1 of earnings"] },
      { title: "Dividend yield", points: ["Yield = annual dividend ÷ share price × 100", "Dividends are not guaranteed"] },
      { title: "Franking credits", points: ["Credits for company tax already paid on profits", "They can reduce tax on dividends for Australian residents"] },
      { title: "Limits of ratios", points: ["Compare similar businesses", "Ratios describe the past, not the future"] },
    ],
    activity: {
      title: "Two-company comparison card",
      steps: [
        "Calculate P/E and dividend yield for two fictional companies.",
        "Explain one reason each ratio could be misleading.",
        "Write a two-sentence comparison using 'evidence suggests' rather than a prediction.",
      ],
      product: "Completed comparison card with calculations and limitations",
    },
    assessment: [
      q("A share costs $20 and earnings per share are $2. What is the P/E?", ["5", "10", "40"], 1, "$20 ÷ $2 = 10."),
      q("A $50 share pays $2 a year in dividends. What is the dividend yield?", ["2%", "4%", "25%"], 1, "$2 ÷ $50 × 100 = 4%."),
      q("What does a franking credit represent?", ["A government grant", "Company tax already paid on profits", "A bank fee"], 1, "Franking credits reflect Australian company tax already paid."),
      q("A dividend yield rose because the share price fell sharply. This shows…", ["the company is safer", "yield can rise for negative reasons", "dividends are guaranteed"], 1, "Yield moves inversely to price, so investigate why the price fell."),
      q("Why compare ratios between similar companies?", ["Different industries have different typical ratios", "Ratios are the same everywhere", "It guarantees accuracy"], 0, "Industry conditions shape typical ratios, so compare like with like."),
    ],
  },
  4: {
    minutes: 60,
    objectives: [
      "Explain how interest rates, inflation and exchange rates affect businesses",
      "Link economic indicators to different sectors",
      "Describe sector rotation without forecasting",
    ],
    acara: ["AC9HE10K01", "AC9HE9K02", "AC9HE10S03"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Show a headline about an interest-rate change. Ask: who might be affected — borrowers, savers, retailers?" },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5 to connect indicators to sectors with examples (banks, retailers, miners)." },
      { phase: "Activity", minutes: 25, teacher: "Students complete the indicator–sector impact grid, then inspect the Radar's Sectors menu and add one sector leader to the Watchlist." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check. Emphasise that links are tendencies, not rules." },
    ],
    misconceptions: [
      "Economic news always moves prices in a predictable direction.",
      "Sector rotation can be timed reliably.",
    ],
    differentiation: "Support: provide sentence starters ('A higher interest rate may…'). Extension: find a current RBA statement and summarise one indicator.",
    slides: [
      { title: "Economic indicators", points: ["GDP growth, unemployment, inflation, interest rates", "Governments and businesses use them to make decisions"] },
      { title: "Interest rates", points: ["Change borrowing costs and saving returns", "Can affect banks, property and retail differently"] },
      { title: "Inflation", points: ["Rising prices reduce purchasing power", "Some businesses can pass on costs; others cannot"] },
      { title: "Exchange rates", points: ["A lower AUD can help exporters such as miners", "It can raise costs for importers"] },
      { title: "Sector rotation", points: ["Investor attention can shift between sectors", "Describe what happened; avoid predicting what will"] },
    ],
    activity: {
      title: "Indicator–sector impact grid",
      steps: [
        "For three indicators, record a possible effect on Financials, Materials and Real Estate.",
        "Open the Radar Sectors menu and record which quadrant each sector sits in today.",
        "Add one sector leader to your Watchlist and write what evidence you would check next.",
      ],
      product: "Completed impact grid and one evidence-based Watchlist note",
    },
    assessment: [
      q("Which is an economic indicator?", ["A company logo", "The inflation rate", "A share ticker"], 1, "Inflation is a widely used economic indicator."),
      q("Higher interest rates generally make borrowing…", ["cheaper", "more expensive", "unchanged"], 1, "Higher rates raise the cost of borrowing."),
      q("A lower Australian dollar may help…", ["exporters such as miners", "only importers", "no businesses"], 0, "Exporters can receive more AUD for goods sold overseas."),
      q("What does 'sector rotation' describe?", ["A guaranteed trading rule", "Investor attention shifting between sectors", "Companies changing sectors"], 1, "It describes observed shifts, not a reliable prediction."),
      q("Which statement best avoids forecasting?", ["Banks will rise next week", "Financials led today on above-average volume", "Miners can't fall"], 1, "Describing observed data separates evidence from prediction."),
    ],
  },
  5: {
    minutes: 60,
    objectives: [
      "Read daily price change and relative volume",
      "Classify a stock into one of four Radar quadrants",
      "Write an evidence-based thesis that separates observation from prediction",
    ],
    acara: ["AC9HE10S03", "AC9HE9S02", "AC9HE9K05"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Show the Radar. Ask: what do you notice? What do you wonder?" },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5. Model reading one bubble's price change and relative volume." },
      { phase: "Activity", minutes: 25, teacher: "Students complete the quadrant detective sheet and place one practice trade with a Radar thesis." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check. Share two strong theses that state uncertainty." },
    ],
    misconceptions: [
      "High-Conviction Expansion is a buy signal — quadrants describe, never predict.",
      "Relative volume shows why investors traded — it shows only how much.",
    ],
    differentiation: "Support: pre-plotted quadrant diagram. Extension: compare a stock's quadrant over several replay days.",
    slides: [
      { title: "Price change", points: ["Today's close compared with the previous close", "Describes what happened, not why"] },
      { title: "Relative volume (RVOL)", points: ["Shares traded ÷ recent average", "1.0× is average; 1.6× is above average"] },
      { title: "The four quadrants", points: ["Expansion: price up, volume up", "Steady Uptrend: price up, volume down", "Selling pressure: price down, volume up", "Consolidation: price down, volume down"] },
      { title: "A quadrant is a question", points: ["Ask what other evidence you need", "No quadrant tells you what happens next"] },
      { title: "Writing a thesis", points: ["Observation + evidence + uncertainty + review date", "Revisit after three closes"] },
    ],
    activity: {
      title: "Quadrant detective",
      steps: [
        "Choose four bubbles, one per quadrant, and record price change and RVOL.",
        "Write one question each quadrant raises.",
        "Place one practice trade with a thesis that includes what would change your mind.",
      ],
      product: "Detective sheet and one practice order with a recorded thesis",
    },
    assessment: [
      q("Price up 1.2% with RVOL 1.5×. Which quadrant?", ["High-Conviction Expansion", "Steady Uptrend", "Heavy Selling Pressure"], 0, "Rising price with above-average volume."),
      q("Price down 0.8% with RVOL 0.6×. Which quadrant?", ["Heavy Selling Pressure", "Orderly Consolidation", "High-Conviction Expansion"], 1, "Falling price with below-average volume."),
      q("RVOL of 2.0× means…", ["the price doubled", "twice the recent average volume traded", "half of investors sold"], 1, "RVOL compares volume with a recent average."),
      q("What does a quadrant tell you about tomorrow?", ["The direction of the price", "Nothing certain; it describes today", "That volume will rise"], 1, "The Radar describes, never predicts."),
      q("Which is the strongest thesis?", ["It's green so it will go up", "Rose on 1.4× volume; I'll check sector news and review after three closes", "Everyone is buying it"], 1, "It records evidence, uncertainty and a review plan."),
    ],
  },
  6: {
    minutes: 60,
    objectives: [
      "Identify company and sector concentration",
      "Apply portfolio guardrails",
      "Evaluate diversification using the Diversification Health score",
    ],
    acara: ["AC9HE9K05", "AC9HE10K05", "AC9HE10S04"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Ask: if your whole portfolio were one mining company, what news could hurt it?" },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5 to explain concentration, correlation and guardrails." },
      { phase: "Activity", minutes: 25, teacher: "Students audit their portfolio and adjust it towards a 75+ Diversification Health score." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check, then exit ticket: one change you made and why." },
    ],
    misconceptions: [
      "Owning many companies in one sector is diversified.",
      "Diversification eliminates losses.",
    ],
    differentiation: "Support: provide a sector-tally template. Extension: explain overlap between an ETF and individual holdings.",
    slides: [
      { title: "Concentration risk", points: ["Too much in one company or sector", "One event can affect most of the portfolio"] },
      { title: "Sectors move differently", points: ["Banks, miners and health care respond to different drivers", "They can still fall together"] },
      { title: "Classroom guardrails", points: ["40%+ in core ETFs", "20% maximum per company"] },
      { title: "Diversification Health score", points: ["Rewards meeting the core target and being invested", "Scores 0 if any company exceeds 20%"] },
      { title: "Diversification limits", points: ["Reduces some risks", "Market-wide falls still affect most holdings"] },
    ],
    activity: {
      title: "Portfolio audit",
      steps: [
        "List holdings with their percentage of portfolio value and sector.",
        "Flag any company above 20% or any sector above 40%.",
        "Rebalance in the simulator and record your new Diversification Health score.",
      ],
      product: "Audit table and a portfolio scoring 75 or more",
    },
    assessment: [
      q("A $10,000 portfolio holds $3,000 of one company. Does it meet the 20% cap?", ["Yes", "No, it is 30%", "Caps don't apply"], 1, "$3,000 ÷ $10,000 = 30%, above the 20% cap."),
      q("Five bank shares and nothing else is…", ["well diversified", "concentrated in one sector", "risk-free"], 1, "All holdings share the same sector drivers."),
      q("What is the main purpose of diversification?", ["Guarantee profit", "Reduce the impact of any single holding", "Increase fees"], 1, "Spreading holdings reduces company-specific risk."),
      q("Can a diversified portfolio still fall?", ["No", "Yes, in a market-wide decline", "Only if it holds ETFs"], 1, "Market risk affects most holdings."),
      q("Which change most improves diversification?", ["Adding a second bank", "Adding a broad ETF core", "Holding only cash"], 1, "A broad ETF adds exposure across many companies and sectors."),
    ],
  },
  7: {
    minutes: 60,
    objectives: [
      "Recognise common behavioural biases",
      "Analyse a low-volume hype case study",
      "Identify warning signs of investment scams and verify sources",
    ],
    acara: ["AC9HE9K05", "AC9HE10K05", "AC9HE9S02"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Show a fictional social post: 'This stock will 10× by Friday!' Ask what feelings it creates." },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5 on FOMO, herd behaviour, confirmation bias and scam red flags." },
      { phase: "Activity", minutes: 25, teacher: "Students analyse the low-volume hype case study and complete the red-flag checklist." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check. Discuss where to report scams (Scamwatch, ASIC Moneysmart)." },
    ],
    misconceptions: [
      "A popular stock must be a good investment.",
      "Scams are easy to spot and only target older people.",
    ],
    differentiation: "Support: provide a red-flag checklist with examples. Extension: rewrite a hype post as a neutral, evidence-based statement.",
    slides: [
      { title: "Your brain and money", points: ["Biases are shortcuts that can mislead", "Everyone experiences them"] },
      { title: "Common biases", points: ["FOMO and herd behaviour", "Confirmation bias and overconfidence"] },
      { title: "Low-volume hype", points: ["Big price moves on little trading can be easy to influence", "Check RVOL and official announcements"] },
      { title: "Scam red flags", points: ["Guaranteed or very high returns", "Pressure to act fast; unlicensed promoters"] },
      { title: "Verify before you trust", points: ["Check ASX announcements and ASIC's licence register", "Report scams to Scamwatch"] },
    ],
    activity: {
      title: "Low-volume hype case study",
      steps: [
        "Read the fictional case: a small company rises 25% on 0.4× volume after a social post.",
        "Tick each red flag present and name the bias the post targets.",
        "List two official sources you would check before making any decision.",
      ],
      product: "Completed red-flag checklist and verification plan",
    },
    assessment: [
      q("Buying because 'everyone else is' is an example of…", ["herd behaviour", "diversification", "compounding"], 0, "Herd behaviour means following the crowd rather than evidence."),
      q("Which is a scam red flag?", ["A licensed adviser with a disclosure document", "A guaranteed 50% monthly return", "An ASX announcement"], 1, "Guaranteed high returns are a classic warning sign."),
      q("A share rises 25% on 0.4× relative volume. What should you notice?", ["Strong participation", "Few shares traded, so the move may be fragile", "A guaranteed trend"], 1, "Below-average volume means fewer participants behind the move."),
      q("Confirmation bias means…", ["seeking information that supports what you already believe", "checking many sources", "reviewing losses"], 0, "It filters out contrary evidence."),
      q("Where can you check whether a financial business is licensed?", ["A social media comment", "ASIC's professional registers", "The promoter's website"], 1, "ASIC publishes licence registers for verification."),
    ],
  },
  8: {
    minutes: 70,
    objectives: [
      "Explain compound growth and its uncertainty",
      "Calculate a 12% superannuation contribution",
      "Evaluate how fees affect long-term balances",
    ],
    acara: ["AC9HE10K04", "AC9HE10K05", "AC9HE10S03"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Ask: would you rather have $1 million today or one cent doubled every day for 30 days?" },
      { phase: "Explicit teaching", minutes: 20, teacher: "Use slides 1–5. Calculate 12% of $60,000 together and explain the super system." },
      { phase: "Activity", minutes: 30, teacher: "Students run the 40-year Super simulator with three fee settings and record the differences." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check. Discuss why real returns are not smooth." },
    ],
    misconceptions: [
      "Compounding guarantees growth — returns can be negative.",
      "A 1% fee is too small to matter over decades.",
    ],
    differentiation: "Support: provide a percentage calculation card. Extension: model a career break and its effect on the balance.",
    slides: [
      { title: "Compound growth", points: ["Returns can earn returns", "Time is a major factor"] },
      { title: "Superannuation", points: ["Employers contribute a percentage of wages", "Teaching scenario: 12% of salary"] },
      { title: "Worked example", points: ["$60,000 × 12% = $7,200 a year", "Tax, caps and eligibility are simplified here"] },
      { title: "Fees matter", points: ["Fees reduce the balance that can compound", "Small differences grow over 40 years"] },
      { title: "Scenarios, not predictions", points: ["Real returns vary and can be negative", "Use scenarios to compare, not to forecast"] },
    ],
    activity: {
      title: "Fee detective with the Super simulator",
      steps: [
        "Run the simulator with $60,000 salary, 5% return and 0.5% fee; record the year-40 balance.",
        "Repeat with 1% and 1.5% fees.",
        "Explain the difference in two sentences and save the scenario.",
      ],
      product: "Three recorded scenarios and a written explanation of fee impact",
    },
    assessment: [
      q("What is 12% of a $50,000 salary?", ["$600", "$6,000", "$12,000"], 1, "$50,000 × 0.12 = $6,000."),
      q("Compound growth means…", ["returns are earned on previous returns", "returns are guaranteed", "fees are removed"], 0, "Reinvested returns increase the base for future returns."),
      q("Why can a 1% annual fee matter over 40 years?", ["It is charged only once", "It reduces the balance available to compound each year", "It increases returns"], 1, "Repeated fees reduce the compounding base."),
      q("A steady 5% return scenario is limited because…", ["real returns vary and can be negative", "it includes every tax", "it is a guarantee"], 0, "Constant assumptions help comparison, not prediction."),
      q("Why is superannuation important in Australia?", ["It funds retirement over a working life", "It replaces all wages", "It is optional for every employee"], 0, "Super is designed to support people in retirement."),
    ],
  },
  9: {
    minutes: 60,
    objectives: [
      "Describe environmental, social and governance (ESG) factors",
      "Compare company disclosures using an ESG scorecard",
      "Identify greenwashing and the limits of ESG data",
    ],
    acara: ["AC9HE9K04", "AC9HE10K05", "AC9HE10S04"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Show two fictional ads claiming to be 'green'. Ask: how would you check?" },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5 on E, S and G, ratings, trade-offs and greenwashing." },
      { phase: "Activity", minutes: 25, teacher: "Students compare two fictional company scorecards and judge which claims have evidence." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Five-question check, then discuss value-based trade-offs." },
    ],
    misconceptions: [
      "ESG ratings are objective and identical across providers.",
      "A sustainability claim in marketing is evidence.",
    ],
    differentiation: "Support: provide a scorecard with prompts. Extension: compare two real annual sustainability reports.",
    slides: [
      { title: "What is ESG?", points: ["Environmental, Social, Governance", "Non-financial factors that can affect a business"] },
      { title: "Examples", points: ["E: emissions, water use", "S: safety, community", "G: board independence, pay"] },
      { title: "Ratings differ", points: ["Providers weigh factors differently", "Read the method, not just the score"] },
      { title: "Greenwashing", points: ["Claims that overstate environmental benefits", "ASIC takes action on misleading claims"] },
      { title: "Trade-offs and values", points: ["No company scores perfectly", "Decide which factors matter to you and why"] },
    ],
    activity: {
      title: "ESG scorecard comparison",
      steps: [
        "Score two fictional companies on six ESG prompts using their disclosures.",
        "Mark each claim as 'evidence provided' or 'claim only'.",
        "Write a recommendation for further research, not a buy decision.",
      ],
      product: "Two completed scorecards and an evidence judgement",
    },
    assessment: [
      q("What does the 'G' in ESG stand for?", ["Growth", "Governance", "Government"], 1, "Governance covers how a company is directed and controlled."),
      q("Which is an environmental factor?", ["Board independence", "Carbon emissions", "Employee pay"], 1, "Emissions are an environmental measure."),
      q("Greenwashing means…", ["overstating environmental benefits", "planting trees", "reporting emissions accurately"], 0, "It describes misleading sustainability claims."),
      q("Why might two providers give one company different ESG ratings?", ["Ratings are random", "They use different methods and weightings", "Only one is legal"], 1, "Methodologies vary, so check how a score is built."),
      q("The strongest ESG evidence is…", ["a slogan in an ad", "audited, specific disclosures with data", "a social media post"], 1, "Specific, verifiable data is stronger than marketing language."),
    ],
  },
  10: {
    minutes: 60,
    objectives: [
      "Identify careers in business and finance and the skills they use",
      "Verify study and entry requirements from official sources",
      "Reflect on financial-literacy learning using evidence",
    ],
    acara: ["AC9HE10K05", "AC9HE9S02", "AC9HE10S04"],
    guide: [
      { phase: "Hook", minutes: 5, teacher: "Ask: which jobs use the skills from this course? Collect ideas beyond 'trader'." },
      { phase: "Explicit teaching", minutes: 15, teacher: "Use slides 1–5 on roles, skills and how to verify pathways." },
      { phase: "Activity", minutes: 25, teacher: "Students research one career and one course from official sources and build a pathway card." },
      { phase: "Assess & reflect", minutes: 15, teacher: "Final mastery check and a written course reflection." },
    ],
    misconceptions: [
      "Finance careers are only about trading.",
      "A sample certificate guarantees university entry.",
    ],
    differentiation: "Support: provide a list of official career sites. Extension: interview someone who works in business or finance.",
    slides: [
      { title: "Many finance careers", points: ["Analyst, accountant, risk, compliance, planning", "Business, data and communication roles"] },
      { title: "Transferable skills", points: ["Numeracy, research and communication", "Judgement and ethical decision-making"] },
      { title: "Verify pathways", points: ["Use official university, TAFE and admissions sites", "Requirements change each year"] },
      { title: "Your learning record", points: ["Evidence, uncertainty and reflection show learning", "A profit alone does not show understanding"] },
      { title: "No confirmed partnerships", points: ["Equitylabz does not confer partner recognition or admission", "Confirm any pathway with the institution"] },
    ],
    activity: {
      title: "Pathway card",
      steps: [
        "Choose one career and list three skills it uses.",
        "Find one course and its prerequisites on an official site; record the source and date.",
        "Write a reflection linking one module to that career.",
      ],
      product: "Pathway card with cited official sources and a reflection",
    },
    assessment: [
      q("Which role uses financial-literacy skills?", ["Risk analyst", "Accountant", "Both"], 2, "Many roles use numeracy, research and judgement."),
      q("Where should you verify course prerequisites?", ["Official institution or admissions sites", "A friend's post", "A sample certificate"], 0, "Only the institution or admissions body can confirm requirements."),
      q("Does the Equitylabz sample certificate grant university entry?", ["Yes", "Only with a profit", "No; no pathway is confirmed"], 2, "It is a learning preview, not a credential."),
      q("Which best shows learning?", ["I made money", "I recorded evidence, uncertainty and what I changed", "I copied a ticker"], 1, "Process and reflection demonstrate understanding."),
      q("Why record the date of career information?", ["Requirements can change", "Dates are decorative", "It is legally required"], 0, "Admissions requirements are updated regularly."),
    ],
  },
};

/** Stable keys preserve saved learning identity while titles and sequence evolve. */
export const MODULE_KITS: Record<number, ModuleKit> = { ...LEGACY_MODULE_KITS };
for (const id of [1, 2, 6]) {
  const kit = MODULE_KITS[id];
  if (!kit) continue;
  MODULE_KITS[id] = {
    ...kit,
    guide: [
      {
        phase: "Act I · hook",
        minutes: 10,
        teacher:
          "Use slides 1–3: elicit prior knowledge, identify the Australian hook and explain the comparison. Ask students to separate evidence from assumptions.",
      },
      {
        phase: "Act II · mechanics",
        minutes: 15,
        teacher:
          "Use slides 4–7: read the chart axes and illustrative-data labels. Students complete the diagnostic and explain why distractors fail.",
      },
      {
        phase: "Act III · judgement",
        minutes: 15,
        teacher:
          "Use slides 8–10: challenge the beginner trap, check the regulatory caveat and discuss the analyst dilemma. Never treat a quadrant as a recommendation.",
      },
      {
        phase: "Act IV · thesis lab",
        minutes: 10,
        teacher:
          "Use slides 11–12: locate actual app controls and build a hypothetical evidence-based sentence. Check asset–role fit, uncertainty and the review plan.",
      },
      {
        phase: "Act V · mastery",
        minutes: 10,
        teacher:
          "Use slides 13–15: complete the three-question mastery check, then begin the coupled mission. The separate five-question assessment is formative; it does not award mastery XP.",
      },
    ],
    minutes: 60,
  };
}
const marketsKit = MODULE_KITS[1];
if (marketsKit)
  MODULE_KITS[1] = {
    ...marketsKit,
    activity: {
      title: "Follow the capital, plan a core",
      steps: [
        "Sort primary and secondary market scenarios and draw the money flows.",
        "Compare a single-company exposure with a broad ETF basket; explain risk, not a recommendation.",
        "Inspect VAS or A200 in Radar, plan a $4,000 virtual core in Portfolio and reflect after the next simulated close.",
      ],
      product: "Capital-flow explanation and a guarded broad-core plan",
    },
  };
const allocationKit = MODULE_KITS[2];
if (allocationKit)
  MODULE_KITS[2] = {
    ...allocationKit,
    activity: {
      ...allocationKit.activity,
      steps: [
        "Design a $10,000 allocation with broad core ETFs, researched satellites and cash.",
        "Use the allocation lab to compare a 45% core plan with the gentle 40% teaching target; check overlap and fees.",
        "Inspect Portfolio, explain a guarded adjustment and review its simulated next-close fill.",
      ],
      product: "Allocation comparison, fee explanation and a risk-aware simulator reflection",
    },
  };
const riskKit = MODULE_KITS[6];
if (riskKit)
  MODULE_KITS[6] = {
    ...riskKit,
    activity: {
      ...riskKit.activity,
      steps: [
        "List company weights, sector drivers and ETF overlap.",
        "Calculate the portfolio impact of a 25% fall in a company at 20% versus 60% weight.",
        "Investigate an underrepresented sector, aim towards 80/100 Diversification Health and explain the remaining market risk.",
      ],
      product: "Sector audit, 5% versus 15% stress test and documented adjustment rationale",
    },
  };
MODULE_KITS[4] = {
  minutes: 60,
  objectives: [
    "Distinguish regulation from a guarantee against loss",
    "Verify disclosures and financial-service licences",
    "Respond to scam pressure using an evidence checklist",
  ],
  acara: ["AC9HE9K05", "AC9HE10K05", "AC9HE9S02"],
  guide: [
    {
      phase: "Hook",
      minutes: 5,
      teacher:
        "Present a fictional guaranteed-return message and ask students what evidence is missing.",
    },
    {
      phase: "Teach",
      minutes: 15,
      teacher:
        "Explain ASIC's regulatory role, disclosure documents and independent licence verification. No regulator endorses this simulation.",
    },
    {
      phase: "Activity",
      minutes: 25,
      teacher:
        "Students build a source and scam-response checklist using official sources. Do not follow suspicious links or share personal information.",
    },
    {
      phase: "Assess",
      minutes: 15,
      teacher:
        "Complete the five-question check and explain why a licence is not a promise of returns.",
    },
  ],
  misconceptions: [
    "A licence guarantees positive returns.",
    "A polished website proves a promoter is legitimate.",
  ],
  differentiation:
    "Support: offer a verification checklist. Extension: compare an official disclosure with a fictional misleading promotion.",
  slides: [
    {
      title: "ASIC's role",
      points: [
        "Regulates financial markets and financial services",
        "Regulation is not an investment guarantee",
      ],
    },
    {
      title: "Official evidence",
      points: ["Company disclosures and product documents", "Cross-check independent sources"],
    },
    {
      title: "Licence checks",
      points: [
        "Use official professional registers",
        "Verify identity, not just a copied licence number",
      ],
    },
    {
      title: "Scam warning signs",
      points: [
        "Urgency, secrecy and guaranteed returns",
        "Never share account access under pressure",
      ],
    },
    {
      title: "Respond safely",
      points: ["Pause and preserve evidence", "Discuss reporting through official channels"],
    },
  ],
  activity: {
    title: "Verify before you trust",
    steps: [
      "Annotate a fictional promotion for urgency, guarantees and missing sources.",
      "List the official disclosure and licence checks you would make independently.",
      "Write a safe response and explain why regulation cannot remove market risk.",
    ],
    product: "Source-verification checklist and a neutral scam-response explanation",
  },
  assessment: [
    q(
      "ASIC regulation means…",
      [
        "returns are guaranteed",
        "financial markets and services are regulated; risk remains",
        "every social post is verified",
      ],
      1,
      "Regulation does not guarantee investment performance.",
    ),
    q(
      "Where should you verify a licence?",
      ["Official professional registers", "Only the promoter's website", "A chat message"],
      0,
      "Use the official register independently and check identity details.",
    ),
    q(
      "Which is a warning sign?",
      [
        "A risk disclosure",
        "A guaranteed 50% return with urgent payment",
        "An official annual report",
      ],
      1,
      "Guarantees and pressure deserve independent scrutiny.",
    ),
    q(
      "An ASX disclosure is…",
      ["a prediction of profits", "a source to analyse critically", "a guarantee against losses"],
      1,
      "Official disclosure is evidence, not certainty.",
    ),
    q(
      "When pressured to share account access, you should…",
      [
        "comply quickly",
        "pause, refuse and discuss safe reporting",
        "share it if the logo looks real",
      ],
      1,
      "Never share access under pressure; use independent verification and official reporting guidance.",
    ),
  ],
};
const behaviourKit = MODULE_KITS[7];
if (behaviourKit)
  MODULE_KITS[7] = {
    ...behaviourKit,
    objectives: [
      "Recognise behavioural biases",
      "Challenge low-volume hype with independent evidence",
      "Write and revisit a risk-aware Radar thesis",
    ],
    activity: {
      title: "From hype to a Radar thesis",
      steps: [
        "Identify FOMO, herd behaviour or confirmation bias in a fictional post.",
        "Rewrite its guarantee as an observation, uncertainty and review plan.",
        "Compare the thesis with Radar price/volume evidence without assuming motive or future direction.",
      ],
      product: "Bias diagnosis and an evidence-based thesis with a review plan",
    },
  };
const careerKit = MODULE_KITS[10];
if (careerKit)
  MODULE_KITS[10] = {
    ...careerKit,
    objectives: [
      ...careerKit.objectives.slice(0, 2),
      "Defend portfolio reasoning using evidence, risk and reflection",
    ],
    activity: {
      ...careerKit.activity,
      steps: [
        ...careerKit.activity.steps,
        "Open Competition to examine Portfolio Defense; assess reasoning, not profit alone. Account defense requirements and once-only XP remain separate from lesson mastery.",
      ],
    },
  };

// Phase 2 shares the complete five-act lesson sequence; keys remain legacy identities.
for (const id of [5,3,7,4]) {
 const kit=MODULE_KITS[id]; const model=MODULE_KITS[1]; if(!kit || !model)continue;
 MODULE_KITS[id]={...kit,minutes:60,guide:model.guide.map(phase=>({...phase}))};
}
const radarKit=MODULE_KITS[5];
if(radarKit) MODULE_KITS[5]={...radarKit,objectives:["Classify price direction and relative volume without predicting","Compare dated timeframes and identify missing historical volume","Inspect ticker evidence and record a review question"],activity:{title:"Radar evidence audit",steps:["Select 1M and Steady Uptrend; note unavailable windows or volume.","Compare two ticker observations without attributing institutional motives.","Save an available company to Watchlist and write a source/date-aware review plan."],product:"Quadrant classification, coverage audit and a saved investigation"}};
const valueKit=MODULE_KITS[3];
if(valueKit) MODULE_KITS[3]={...valueKit,activity:{title:"Valuation with context",steps:["Calculate P/E, market cap and dividend yield from the lesson's hypothetical figures.","Explain why a low P/E can reflect risk; trace the 30% tax-imputation example without assuming eligibility.","Inspect two available peers in Radar; record supplied financial fields and dates, with missing values marked unavailable."],product:"Worked calculations and a source-labelled peer comparison"}};
const biasKit=MODULE_KITS[7];
if(biasKit) MODULE_KITS[7]={...biasKit,objectives:["Identify loss aversion, anchoring, confirmation bias and disposition effect","Define objective thesis review criteria","Compare entry/current evidence and reflect on positions"],activity:{title:"Thesis review loop",steps:["Identify the bias in a fictional downgrade scenario.","Write a review criterion based on verified evidence rather than entry price.","In Portfolio's Thesis Journal, compare two filled positions and save Post-trade reflection notes; use a review plan if there are no positions."],product:"Bias diagnosis, pre-defined review criteria and honest reflections"}};
const protectionKit=MODULE_KITS[4];
if(protectionKit) MODULE_KITS[4]={...protectionKit,activity:{title:"Source-grounded learning thesis",steps:["Identify urgency, guarantees and unverifiable screenshots in a fictional promotion.","Use ASIC INFO 269 to distinguish factual explanation from advice; do not issue a blanket legal verdict.","Read Morning Pulse and available company evidence; record original sources, dates, missing coverage and uncertainty without private information."],product:"Verification checklist and an evidence-clean learning thesis"}};

export function gradeAssessment(questions: Question[], answers: Record<number, number>) {
  const correct = questions.reduce((s, item, i) => s + (answers[i] === item.answer ? 1 : 0), 0);
  return { correct, total: questions.length, passed: correct >= PASS_MARK };
}
