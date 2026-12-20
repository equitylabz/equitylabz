# Student Home page after sign-in

## What students will see

A short, calm Home page that answers three questions: where am I, what do I do next, what changed in the market. It follows the Watchlist look (large glossy 3D icons, bright glass cards, generous spacing) and does not repeat the Tower or any checklist.

```text
[ ticker row ........................................ Menu ]
[ logo + Financial Literacy Simulation banner              ]

1  Welcome back, {handle}        [ Continue: {next task} → ]
   Floor badge · class name (if joined)

2  Your floor (compact)          3  Market at the close
   Floor title, XP bar,             Index value and change,
   "X of Y tasks done"              three biggest movers,
   → Open the Equity Tower          date + source label

4  Four picture shortcuts
   Watchlist | Portfolio | Equity Literacy | ASX Radar
```

### 1. Welcome row
- "Welcome back" with the student's handle (never a real name), their floor badge and class name when they have joined one.
- One button only: the same next task the Tower already shows, e.g. "Finish Module 5 and pass its quiz". It opens that task directly. When every task is done it reads "Open the Equity Tower".
- Teachers see "Open Teacherboard" instead.

### 2. Your floor
- Floor title and illustration, XP bar to the next floor, and one line such as "3 of 5 tasks done for Investor".
- No task list here. A link opens Get Started for the full Tower.

### 3. Market at the close
- Index level and change, plus the three largest movers, each with an arrow and sign so colour is never the only signal.
- Shows the date of the close and whether it is connected, saved or sample evidence. No "live" wording unless a connected close arrived.
- Tapping a mover opens the same ticker card used on Watchlist. A link opens the full market summary on Get Started.

### 4. Four shortcuts
- Watchlist: number of companies and ETFs being watched.
- Portfolio: current value from the A$10,000 practice balance, with a cash / ETFs / companies bar. Shown as "Opens at Banker" for students below that floor.
- Equity Literacy: modules completed out of 10.
- ASX Radar: shown with a lock and "Opens at Analyst" until the student reaches that floor.
- Competition appears as a fifth tile only when the teacher has enabled it.

## What changes around it
- Signing in, resetting a password and tapping the logo lead to Home.
- Home becomes the first item in the existing Menu. No second navigation bar.
- Get Started stays exactly as it is, with the Equity Tower and task screens.
- The existing notice strip at the top of every page stays as the only compliance wording.

## Left out of the suggested brief, and why
- The four-step orientation checklist: you chose Tower progress.
- A$100,000 balance: the simulation uses A$10,000.
- "School-Safe", ST4S readiness wording, and "Supported by James Cook University & Queensland Country Bank": these stay unshown until confirmed.
- "ACARA v9 & QCAA" badge: the mapping is still labelled draft.
- First name in the greeting: accounts hold a handle only.
- Market Vibe gauge with a score: the feed provides no such score, so it would be invented.
- Sync time read from the company profiles table: the closing-data feed already supplies the correct date.
- Balanced Mastery score tile: the competition is hidden until a teacher enables it.

## Checks before reporting done
- A new student (Junior Cadet), a Banker and an Analyst each see the correct button, locks and shortcuts.
- A teacher account sees the Teacherboard button.
- Sign-in lands on Home; every link on the page opens a real destination.
- Laptop (1280), your current screen (869×575) and phone (390), in light and dark.
- Existing tests still pass, plus new tests for the Home summary rules.

## Technical details
- New route `src/routes/_authenticated/home.tsx` with `pageHead`, rendered inside the existing `AppShell`.
- New pure module `src/lib/home-summary.ts`: derives the CTA from `nextStep()` in `tower-steps.ts`, the "X of Y" count from `gateRows()`, shortcut lock states from `status.radarUnlocked` and floor order, and top movers from the watchlist feed. Unit tests in `src/test/home-summary.test.ts`.
- New `src/components/app/HomeHub.tsx` using `useTower`, `useAccount`, `useDemo`, `useMarketFeed("index")` and `useMarketFeed("watchlist")` (already cached by the ticker and Radar, so no extra polling), `allocationSlices()` from `portfolio.ts`, `module-progress`, and `RadarInformation` for mover cards.
- Icons reuse `WATCHLIST_ICONS`, `PORTFOLIO_ICONS`, the Radar illustrations and `FLOOR_ICONS`; one new "home" illustration generated in the same style and stored as a CDN asset.
- `src/lib/nav.ts`: add `/home` first, extend the `to` union; `AppShell.tsx` `NAV_BENTO` gains `/home`.
- Redirects to change: `auth.tsx` (lines 17 and 140), `reset-password.tsx`, `IdentityBanner.tsx` logo link, `AppShell.tsx` sheet logo link. Task links in `tower-steps.ts` keep pointing at `/dashboard`.
- The guest `/demo` route is not changed.
- No database or schema changes. One AGENTS.md rule: Home derives every figure from the Tower and feed helpers and owns no progress state of its own.

## Optional ideas
- Add a "What changed since your last visit" line once visit dates are stored.
- Add a short teacher version of Home with class code and pending defenses.
