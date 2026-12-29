# Roadmap

- [x] Bring ASX Radar to the Watchlist design standard: six fresh glossy 3D illustrations, bright market summary tiles, clearer controls, roomier Rotation Lens and illustrated pattern guide; market and trading logic preserved; 1280px, 950px, phone and dark mode checked; all 330 tests passed.

- [x] Connect ticker reviews to their sector/category on Radar; MIN review handoff, Materials label/stocks, manual sector changes, selected MIN journey and phone navigation verified in the signed-in app with sample evidence; 329 tests passed.

- [x] Rebuild the Equity Tower to the uploaded 3D building concept — generated isometric seven-storey tower with an empty lift shaft and rooftop sign, seven floor pills aligned to the building's bands, and a floor-number marker on the student's floor; desktop and mobile checks passed, 278 tests passed, no progression, gate or XP changes.

- [x] Step 3.5 visual-only Tower repair — connected illustrated building, full-colour icons, one checklist, compact market/Pulse flow, class-only task labels, Stage 0 picker repair, guest preview, Analyst/mobile/desktop screenshots and dated Watchlist label; no progression or XP changes. Exactly five Watchlist columns verified; short reason "I shop there" saved; Pulse scroll, Analyst Radar and 278 tests passed.

- [x] Prepare ASX Company Profiles secure sync — replaced the invalid database credential save step with the app-owned sync URL and Header Auth; reset N8N_SYNC_SECRET through the secure form. Weekday 5:15pm Sydney schedule and BHP-only test mode unchanged.
- [x] Expand company-profile sync — active n8n workflow now covers all 128 Watchlist instruments once, including all twelve current portfolio holdings and the original eleven; BHP authenticated save verified 13 Dec 2026.
- [ ] Verify the first full company-profile run — the expanded weekday 5:15pm Sydney workflow is active, but its first complete 128-ticker execution has not run yet.
- [x] Company Profile ticker research — seeded eleven public reference profiles with unavailable unsynced figures; replaced ticker-card Company News and added Portfolio holding profiles; signed-in Radar/Watchlist/Portfolio and phone checks plus 256 tests passed.

- [x] Reduce repeated feed requests — thirty-minute shared refresh, fresh navigation/focus reuse and hidden-window pause; signed-in traffic checks and 251 tests passed. Nightly Close unchanged; publish to apply to the public app.
- [ ] Replacement ticker-intelligence workflow — owner selected the proposed one-row-per-ticker n8n pipeline to replace the current Yahoo summary pipeline; Google News RSS and ASX announcement licensing are not yet obtained, so choose permitted substantive article/document sources and resolve branch joining, schema migration and safe cutover before building or deactivating the existing feed.
- [x] Compact company intelligence reader — ticker open/close, two relevance-first articles, ten-sentence display maximum and thesis exercise removal verified in account Watchlist, Portfolio and ticker card; phone/dark checks and 246 tests passed.
- [ ] Full Yahoo article access — requires verified permitted article text; keep headline/excerpt coverage honest, no unapproved scraping.

- [x] Personalised company newsroom — holdings/watchlist ticker selection, company-named headline priority, same-close market/sector evidence and interactive thesis lab verified in account Portfolio, Watchlist, Radar and Dashboard; laptop/phone/dark checks and 241 tests passed.
- [x] ASX announcements paused — shared cards removed, generation disabled and announcement-derived health alerts excluded; no stored account data removed.
- [x] Yahoo article retention — active n8n builder retains five independently matched stories per ticker for thirty days; weekday 5:30pm Brisbane schedule unchanged. Last successful run replay restored news only, including two dated WHC stories, without changing market observations.
- [ ] News depth/coverage — saved Yahoo responses contain headlines, no article excerpts; ten-sentence factual summaries need permitted substantive source text. IXJ, NDQ and MIN still have no matched stories. No restricted scraping or invented reporting.
- [ ] Next nightly news run — activated version verified, but its first scheduled execution has not happened yet.

- [x] Learning briefs — six clearly labelled sections in shared news/announcement cards; guest and signed-in cached news verified on laptop/phone; source gaps preserved, no outbound links, 231 tests passed. Existing summaries retained; future changed stories use the richer factual prompt.

- [x] In-app ticker intelligence — expandable cards verified across Radar, Watchlist, Portfolio and Dashboard Pulse, laptop/phone/dark views; 59 supplied stories cached, repeat sync generated zero; no verified announcements supplied.
- [ ] Publish in-app ticker intelligence — publish before the new hourly summary schedule can reach its new handler; n8n continues supplying its existing nightly headlines, not newly fetched hourly stories.

- [x] Focused research filters — All tickers/Mixed evidence removed; Under pressure and purple matches verified in guest/account views; 23 focused tests passed.

- [x] Purple research filters — all six tab counts match Radar circles in guest and signed-in views; ETFs and light/dark visuals verified.

- [x] Rotation Lens time clarity — date axis follows the pill (1/5/21 closes); guest and signed-in ranges and inspection verified; research-filter history unchanged.

- [ ] Teacher account setup — the existing SchoolTeacher request awaits the owner’s approval in Administration; class creation and student assignment follow teacher approval.
- [ ] Nightly feed coverage — Monday's scheduled run completed with 201 quoted instruments; check remaining Yahoo quote gaps and the next scheduled news run after this repair.

- [ ] Portfolio daily closing records — checks passed and Tuesday baseline recorded; publish the updated app before the weekday 5:50pm job can record future closes.

- [x] Conviction Lens — four 1D/1W/1M evidence cards and ticker testing verified on laptop/phone, including dark mode and real Yahoo coverage.
- [x] Radar daily history — active n8n workflow updated; 201 ticker histories backfilled and retained in Cloud; window/baseline/coverage tests passed.
- [ ] Publish Radar history update — app publication is needed for future scheduled Cloud retention; next scheduled run of the updated Yahoo workflow remains unverified.

- [x] Rotation Lens redesign — dated ticker journey, peer evidence and URL research filters; review/profile shortcuts verified in guest and signed-in Yahoo views, laptop/phone/dark mode; 214 tests passed.
- [x] Equity Tower Step 4 — mobile summary, floor icons on pills, glow + lift car, stage panels, compare/explain/weekly-review screens, guest lands on Tower.
- [x] Equity Tower Step 4A — nine numbered teaching cards with shared floor inspection, real evidence progress, next action and task, XP/badges, seven-floor guide and demoted market; Mia guest sample, compact phone cards and smooth XP refresh verified with a disposable Junior Cadet (3 saves, 30 XP, 3-of-3 gate and First Watch) plus the owner's Analyst view; 282 tests passed.
- [x] Prompt A floor-direction correction — entry achievements are separate from forward learning in Welcome, Can See, inspection, checklist, Next Step and Seven Floors; Welcome/Can See share the real next unfinished gate and old Unlock labels now name the next floor. Junior Cadet, Teller, Analyst and Investor component checks plus signed-in Analyst, locked Investor, phone and guest Junior Cadet browser checks passed; 287 tests, no layout, visual, Watchlist, XP or gate changes.
- [x] Get Started rebuilt to three parts (where you are, one next step, what is next) from the owner's deck; welcome, can-see, XP/badges and seven-floor cards removed, market and Pulse kept as one closed line at the bottom. Signed-in Analyst on laptop and phone plus guest sample checked.
- [x] Floor tasks moved to the approved floors — Teller 30 XP; Lobby 3 picks; Teller Modules 1–2 + reasons; Banker thesis, first order, Modules 3–4; Analyst compare + Modules 5–6; Investor 4 holdings, 40% core, 20% cap, Modules 7–8; Wealth Planner weekly reviews, price move, Modules 9–10, 10 balanced closes, defense. Pulse no longer required. All three existing accounts keep their floors.
- [ ] Owner to decide: move the daily Pulse from Get Started to Portfolio (it is currently the only place a student can mark it read), and whether "explore the sector tiles" should become a checked task.
- [x] Upgraded the Portfolio value chart with professional styling, accurate all-order history from 3 December, fill tooltips and a 1W view; desktop, phone, periods and 301 tests verified.
- [x] Brought the Portfolio page up to the Watchlist visual benchmark with six custom glossy 3D section icons, vivid badges, clearer hierarchy and spacing; preserved all calculations and verified every section on desktop, phone and dark mode, with 301 tests passing.
- [x] Approved Crystal Glass header — supplied logo integrated into the full-width lower banner with glossy Tower/finance artwork, aligned ticker above and right-side Menu; desktop, 869px, phone, dark theme and controls checked; 301 tests passed.
- [x] Two-way device sync — laptop and phone exchange changes within seconds without reloading and never overwrite each other; verified with a temporary student on laptop and phone screens; 305 tests passed.
- [x] Interactive Tower floors — tap-to-open briefing under each floor (who works here, real jobs and study, practise, prove checklist, one button), own floor open by default; floors above the student's stay closed until the current floor's tasks are done (owner, 17 Dec). Every floor tapped on laptop, 869px and phone, signed-in Analyst and guest Cadet; 321 tests passed.
- [x] Student Home page — post-sign-in page with one Tower next task, compact floor summary, market at the close and picture shortcuts; sign-in, password reset and the logo lead to it; Home first in the Menu.

- [x] School-managed accounts — public signup closed, teacher requests and admin approval/decline, class-scoped student creation, mandatory first-password change and three-choice sign-in. Owner console, temporary-password changes on two devices, direct-data/XP denials and duplicate-email safety checked; 363 tests passed.
- [ ] School account email verification — account-setup email sending is exercised, but mailbox receipt and following a real recovery/setup link await a recipient’s check; no test sign-in links minted with privileged credentials.
- [ ] Confirm school-managed publication — publication requested for app.equitylabz.com.au; deployment completion is not yet verified. Public signup is already disabled in the shared service.
- [x] Teacherboard redesign — own page with Class progress, Students (add, reset password, move, remove), Portfolios (recorded-close values, trades and reasons, defenses) and Lessons (class results and teaching kits); checked as a test teacher on laptop, 869px, phone and dark, and read-only against the real class.
- [ ] Publish the Teacherboard — live site still shows the old Teacherboard inside Competition until published.
- [x] View tabs and student score card — students see Teacherboard and Parent Companion idle; a teacher's Student tab leads to a student sign-in; new score card (XP, modules, class rank, certificate, evidence CSV) in the Teacherboard and the guest sample. Checked as a test student and test teacher, and on 869px, phone and dark.
- [ ] Publish the view tabs and student score card — the live site keeps the old tabs and student panel until published.
- [x] Compliance wording — ST4S/ASIC "coming soon" lines removed, each status stated once on the Trust page; stale "on this device" copy corrected; draft Privacy policy, Collection notice, Terms and Trust pages linked from sign-in and Settings.
- [ ] Legal pages — business name, ABN and privacy contact added; awaiting professional review and publishing.

- [x] Restore the original Equity Tower design and combined floor briefings; remove the new career panels, floor lighting and rooftop experience. Earlier legal pages and progression rules preserved.
- [x] Remove the landing test page and its app-only artwork/code from the school project.


- [x] App search setup — connected Search Console, published the public-only router-derived sitemap and canonical addresses, and excluded account recovery/classroom pages from results. Live sign-in and Trust verified; Google downloaded all five public URLs with zero errors/warnings; 404 tests passed.
- [ ] Google app indexing — homepage and sign-in were unknown to Google at setup; sitemap accepted 27 Dec 2026. Await Google crawl/index decisions; manual Request indexing is available in Search Console URL Inspection for https://app.equitylabz.com.au/auth.

- [x] Pre-pitch updates — guest-only lesson/trading/lens/certificate locks and welcome messages, concept labels, legal contact/generic partners, current-session guest Tower, PIN/landing cleanup and four Radar descriptions. Guest student/teacher, laptop/phone and signed-in student learning/order access verified; 412 tests passed. Signed-in teacher-specific workflows were not exercised; shared account access covered by tests.
- [ ] Publish the pre-pitch changes — preview verified; live site awaits publishing.

- [x] Teacherboard rubric updates — guest evidence and feedback downloads locked; shared structured rubric added to signed-in student details with Download sample feedback. Guest browser checks, isolated CSV download and signed-in detail tests passed; 420 tests passed. No school records changed. Approved-teacher browser verification unavailable because the available account is a student.
- [x] Branded Teacherboard evidence and sample feedback PDFs with simulation name, existing logo, paginated sections and sample disclosure; small guest module locks. Guest role navigation and isolated browser downloads verified, PDF pages visually checked with no clipping; no school records changed. Real approved-teacher login and iOS download not exercised.

- [x] XP audit fixes — Health Check wording now says 25 XP once per week; Watchlist reason XP shown once and a full module as 250 XP on Get Started; Competition floor names and medallions use the Tower thresholds; XP bars fill the same way on Get Started, Home and the menu. XP reference PDF saved to Files. 421 tests passed; no XP amounts, thresholds or records changed.

- [x] Nightly close reliability — the app now answers the nightly schedule at once and finishes saving closes afterwards; before, the schedule hung up after a few seconds and most trading days since 9 Dec were never recorded. n8n runs and the feed were healthy throughout.
- [x] December closes restored — 29 Dec recorded by the live job; 30 closes rebuilt for 9, 11, 14–16, 18 and 21–24 Dec from the feed's real closing prices and each account's holdings (checked to the cent against the recorded 10 and 17 Dec closes). CairnsStudent_1 has no close for 11, 14 or 15 Dec: its portfolio was reset then and the earlier share quantities are not on record.
- [x] Nightly close keep-alive — the live host hands its keep-alive on the request, not where the first fix looked, so both scheduled jobs were still being cut off. Fixed, published and confirmed on the live site 29 Dec: the close job answered "accepted" in about a second and finished saving 12 seconds later.
- [ ] Confirm the scheduled 5:50pm run on Wed 30 Dec records a close by itself.
