<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Roles live in public.user_roles; public signup is closed, students are provisioned through class-owned teacher actions using trusted metadata, and teachers need admin-reviewed requests. school-accounts owns provisioning and school-access-middleware plus restrictive RLS/RPC checks enforce first-password setup. Why: account choices and editable metadata must never grant classroom privileges.
- profiles UPDATE is column-granted (handle, year_level) only. Why: XP and class must not be user-editable; class joins go through the join_class() function.
- Signed-in sections live under src/routes/_authenticated/ and share AppShell; menu items come from src/lib/nav.ts. Why: one source for the main menu.
- Course module titles live in src/lib/modules.ts. Why: titles are set by the course author and change in one place.
- ST4S, ASIC and university status appear once, on /trust, as not done. Why: owner rule.
- Legal pages share LegalPage and lib/legal.ts. Why: one source.
- Market data is end-of-day; orders fill at once at the latest close via fillNow, never left pending. Why: students see the holding immediately, no time pressure.
- Signed-in classroom state lives in a user-keyed DemoProvider synced to classroom_workspaces inside AppShell through workspace-sync (each device tracks the account version it last matched, writes are compare-and-set, and it re-checks on return, focus and reconnect with no fixed poll, retrying only an unsent save each minute; device clocks are never compared); /demo uses a non-persisted guest provider and DemoLink; demo XP, role views, consent and trades never write to account records. Why: presentation switching must not elevate permissions or alter real school data.
- Demo quote generation and trading rules are pure functions separate from lesson content and views. Why: next-close fills, guardrails and once-only quiz rewards can be tested independently.
- Sample Radar history, sector aggregation and activity ranking live in pure demo-radar functions; order records carry decision snapshots and device-local reflections, with only the selected code passed to the current-session ticket. Why: keeps analysis reproducible, preserves trade reasoning and prevents replay prices becoming order context.
- Account queries distinguish expired sessions from connection failures; retry transient failures and recover expired sessions through the root error boundary without changing the managed route gate. Why: a failed user request must not falsely sign out a learner or strand a protected page.

- Render the uploaded brand image through the shared BrandMark component and its CDN asset pointer; derive the public favicon from the same image. Why: keeps branding consistent without storing the full image in the repository.
- Radar presentation collections and momentum grouping live in radar-view-data, separate from the trading universe; market caps and additional quotes are explicitly fictional. Why: a richer classroom display must not imply verified rankings or expand trading permissions.
- Radar uses deterministic d3-force quadrant spacing, no trails/connectors, and absolute window-price-movement sizing with readable minima; motion respects reduced motion. Why: readable tickers and equal sizing for rises/falls.

- RadarInformation shares ticker inspection; Add to Portfolio passes only the ticker. Why: one guarded order flow.

- Classroom scenario, diversification score and FIFO journal lot calculations live in classroom-learning; MorningPulse is shared across dashboard and portfolio, never Radar. Why: keeps learning indicators reproducible without duplicating the briefing on Radar.
- Nav tints, tier medallions, module badges and quadrant pills use tone tokens in styles.css and BrandIcons; brief claims (1-hr delay, ASIC compliant, JCU verified, consent verified) stay unshown. Why: one visual system without unverified claims.
- Per-module teaching kits (guide, slides, activity, 5-question assessment, answer key, ACARA v9 codes) live in src/lib/module-kits.ts and render via ModuleKit; ACARA codes stay labelled "draft mapping". Why: one uniform standard for all ten modules, pending educator review.
- Interactive 15-slide decks live in lesson-decks and render through LessonDeck; all ten three-question mastery checks reuse recordScore and never duplicate XP. Why: preserves existing best-attempt rewards across lesson entry points.
- Historical portfolio equity replays executed fills in foundation; benchmark paths are explicitly fictional and pulse streaks count unique AEST read dates only. Why: charts and streaks must never invent student activity or market observations.
- Education ecosystem cohorts, per-cohort rubric feedback and timestamped sample acknowledgements share the user-keyed DemoProvider; guest state never persists and cannot enrol learners or verify consent. Why: role previews must stay consistent without touching school records.
- Proposed pathway criteria and sample assessment exports live in education-ecosystem; JcuCredentialModal presents only a non-issued Equitylabz preview, with missing mastery checks counted as zero. Why: prevent partial-course scores or sample IDs implying university credentials.
- Home market data comes only through useMarketFeed (VITE_N8N_FEED_BASE_URL) with market-feed sample builders as fallback; "live" labels show only when a valid live payload arrived. Why: the page must never blank or claim a live feed that isn't connected.
- Watchlist discovery and its 128-item universe live in watchlist-data; Radar retains its separate 40-company presentation basket. Every ETF counts equally toward the 40% ETF target (isCoreEtf is true for any ETF); there is no core/satellite list. Why: the owner chose one simple ETF rule on every screen.
- The Equity Coach is paused and fully removed (routes, UI, state, coach_preferences table); rebuild from scratch if revived. Why: focus is pedagogical content; nothing should reference a Coach that does not exist.
- Account XP is server-authoritative: the client sends award keys from xp-awards to the claim_xp security-definer function, which validates fixed amounts/caps and pays each key once (xp_awards); profiles.xp is the sum. Why: XP follows students across devices and cannot be edited directly.
- Watchlist news is optional in watchlist-feed; missing headlines render unavailable, not sample news. Why: valid EOD quotes must not depend on news coverage.
- Feeds via authenticated RPC; guests see samples. Why: protect connector keys.
- AppShell owns MarketTicker. Why: avoid duplicate logo/menu tickers.
- AppShell renders IdentityBanner beneath its ticker/Menu row using shared BrandMark and CDN artwork; Crystal Glass tokens stay bright in both themes. Why: preserve the approved unified header across account pages.
- Watchlist rows/tiles open RadarInformation; icons via watchlist-icons. Why: one inspection flow.
- Tower module gates are one per module (module-N), keyed by the course position students see and resolved to the permanent lesson identity; in-module task and completion state comes from module-progress. Why: each module ticks off separately and the number on a task matches the number on the module.
- useMarketFeed shows the last saved close while a fresh one loads (source "cached", loading true) and falls back to samples only when no close was ever saved; Radar marks its lens as loading instead of counting sample figures. Why: practice ETFs move in lockstep, so sample counts read as missing ETF data.
- Signed-in students land on /home (HomeHub); it owns no progress state and derives its one next task, floor summary, shortcut locks and movers from home-summary over the Tower, workspace and feed helpers, opening Get Started tasks through the dashboard task search field. Why: Home and the Tower must never show two definitions of progress.
- Teacherboard (/teacherboard): pure rules in teacherboard, student-card (card, rank, evidence CSV) and role-views (view tabs), reads in teacherboard.server; class-owned server functions return summaries, values use recorded closes only, account tools refuse non-student accounts. Why: review must not widen data access.
