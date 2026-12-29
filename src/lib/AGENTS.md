# Competition architecture
- Keep proposed scoring and ranking in pure competition functions; use fictional benchmark replay only until observed history exists. Why: reproducible tests must not imply official ASX performance.
- Keep defense validation in competition-defense, independent of classroom state. Why: avoids circular schema imports and shares validation across account and sample submission paths.
- Account defenses use authenticated RPC and database-validated immutable submissions with a once-only XP award; presentation defenses stay in DemoProvider and never award account XP. Why: retries and role previews cannot modify account rewards or confer school permissions.
- Verified guardian consent never derives from sample acknowledgements, and teacher endorsements use class-scoped server checks. Why: presentation controls cannot unlock championship access or university recognition.

## Radar observations
- Research tab counts and Radar purple circles share rotationCandidates and the selected rolling window. Why: visual matches must never disagree with the filter list.
- Keep timeframe calculations and hypothetical exposure previews in conviction-radar; price-only connected history never establishes window volume or verified index membership. Why: students must distinguish observations from unsupported conviction claims.
- Conviction Lens rotation, research filters and peer evidence live in conviction-lens; journeys recompute dated rolling quadrants and peers exclude the selected ticker, using same-close covered observations. Why: overlapping windows are not a chronology and missing coverage must not imply sector support.
- Radar history uses date-keyed rolling Yahoo bars in radar-history, persisted by the verified nightly handler and read through the authenticated feed; preserve supplied raw closing precision and omit incomplete price-volume quadrants. Why: cross-window comparisons need matching historical volume, not today's RVOL.

## Simulation close
- The saved classroom workspace shape lives in src/lib/classroom-workspace.ts and is the only reader for both the browser provider and the nightly close route. Why: a state one writes must stay readable by the other.
- The nightly auto-close is a managed schedule calling /api/public/close-simulation: it records valuations and fills any order still pending from the retired queue at the feed's closing price with the manual button's guardrails, applies one session once per workspace, and defers recently-active fills while recording valuation independently. Only a feed dated today can run the close; workspace updates use compare-and-set. Why: fills track the market calendar without double-applying a close or overwriting unsaved work.
- Account daily closing history lives in portfolio_daily_closes, owner-readable and job-written; portfolio-closes computes snapshots only from covered feed prices independently of pending orders or simulated day. Why: record real closing values without overwriting active student work or inventing history.
- Connected Portfolio chart history lives in observedPortfolioHistory: replay every filled order with retained dated bars and recorded closes, using execution prices only for order-day gaps and never sample quotes. Why: keep early orders visible without inventing prices.
- Portfolio section illustrations use portfolio-icons CDN pointers and the shared PortfolioSectionHeader; only the overview illustration loads eagerly. Why: consistent Watchlist-standard hierarchy without layout shifts or unnecessary image priority.

## Portfolio Health Check
- Keep alert selection and completion checks in portfolio-health; only supplied covered quotes and recent dated HTTPS stories generate connected alerts. Why: both entry points must show the same event without inferred causes or fictional macro news.
- Health-check awards use health:YYYY-MM-DD in the shared XP ledger through submit_portfolio_health_check, with server-verified market-close eligibility and one immutable submission per owner/date. Why: retries and multiple events cannot multiply rewards or change account portfolios.
- Health submission verifies the current protected feed in portfolio-health.functions before the service-only save RPC; cached historical reviews retain the owner-recorded-close RPC path. Why: a delayed chart record must not block a genuine morning review or let clients invent reward dates.

## Company profiles
- company-profile owns ticker normalization, stock/ETF metadata labels, financial-stat ordering and reference/sync status; CompanyProfileAccordion reads one profile by uppercase ticker through readCompanyProfile (guest-open); company_profiles has no browser access rule. Why: every ticker entry point shares the same labels and unavailable-data honesty.

## In-app ticker intelligence
- TickerIntelligenceCards shares headline-led company intelligence reading across Radar, Watchlist, Morning Pulse and Portfolio; disclosures are hidden while subscription access is absent. Why: students stay in-app without implying announcement coverage.
- ticker-intelligence owns source-only fallbacks and validation; missing releases stay unavailable, and press coverage never becomes an official ASX announcement. Why: summarisation must not invent facts or coverage.
- ticker-news derives personal ticker unions, title-level company relevance, exact story matching, two-card selection and same-close market/peer observations; PersonalTickerNews shares their reader across Portfolio and Watchlist. Why: news relevance follows each learner without storing reading choices or altering trades.
- Source fingerprints include bounded per-article evidence; full summaries require substantive input and ten generated sentences, with teaching context separate. Why: thin headlines cannot become invented long-form reporting.
- A verified hourly sync answers the scheduler at once and finishes through continueAfterResponse (background.server), claiming changed source fingerprints in ticker_intelligence_cache before streaming Gateway inference in small batches; a claim left unfinished is retried once, then kept as the headline brief. Student reads only attach matching cached summaries. Permanent credit/policy failures pause ticker_intelligence_control. Why: the scheduler waits 5 seconds and cancels longer runs; one shared generation per changed story, no repeated click costs or unsafe retries.

- PersonalTickerNews starts collapsed; shared readers show at most two relevance-first stories and ten complete summary sentences, with no thesis exercise. Why: compact reading must stay consistent across entry points.

- Equity Tower floors, gates, grandfathering and badges live in pure src/lib/equity-tower.ts; callers pass account-saved evidence only (source "sample" never satisfies a gate). New Tower evidence and XP (reasons, comparisons, moves, weekly reviews, overrides) is written only through security-definer save_* / grant_tower_override functions; Get Started, the menu profile and the Radar lock read it through useTower (tower-steps maps gates to next steps); the retired tiers ladder is no longer shown there. Why: XP alone never promotes and evidence must be server-checked.

- Tower pills, glow band and lift car sit at FLOOR_BAND_PCT over the illustration; re-measure when artwork changes. Get Started is exactly three parts built from EquityTower (TowerGraphic = where you are, NextStepCard or the opened task = one next step, NextFloorChecklist = what is next, no buttons); tasks on floor N are GATES[N+1], next-step mapping lives in tower-steps and tower-journey holds each floor's tap-to-open briefing (career context, practise list, checklist rows and the one action button, derived from the same gates and nextStep). Why: one continue action, and the floor copy must always match the gates.

## Search discovery
- Keep sitemapRouteInventoryVersion = 1 and derive sitemap paths from explicit route staticData.sitemap decisions; exclude the authenticated subtree and non-discoverable routes. Why: public discovery must not list classroom records, recovery pages, APIs or test pages.

- Teacherboard individual evidence and sample feedback use the shared teacherboard-pdf renderer, prepared locally before download with the existing brand image; class CSV remains available. Why: branded paginated exports must not upload student records or save sample grades.
