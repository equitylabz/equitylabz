# Competition architecture
- Keep proposed scoring and ranking in pure competition functions; use fictional benchmark replay only until observed history exists. Why: reproducible tests must not imply official ASX performance.
- Keep defense validation in competition-defense, independent of classroom state. Why: avoids circular schema imports and shares validation across account and sample submission paths.
- Account defenses use authenticated RPC and database-validated immutable submissions with a once-only XP award; presentation defenses stay in DemoProvider and never award account XP. Why: retries and role previews cannot modify account rewards or confer school permissions.
- Verified guardian consent never derives from sample acknowledgements, and teacher endorsements use class-scoped server checks. Why: presentation controls cannot unlock championship access or university recognition.

## Radar observations
- Keep timeframe calculations and hypothetical exposure previews in conviction-radar; price-only connected history never establishes window volume or verified index membership. Why: students must distinguish observations from unsupported conviction claims.

## Simulation close
- The saved classroom workspace shape lives in src/lib/classroom-workspace.ts and is the only reader for both the browser provider and the nightly close route. Why: a state one writes must stay readable by the other.
- The nightly auto-close is a managed schedule calling /api/public/close-simulation: it fills queued orders at the feed's closing price with the manual button's guardrails, applies one session once per workspace, and defers recently-active fills while recording valuation independently. Only a feed dated today can run the close; workspace updates use compare-and-set. Why: fills track the market calendar without double-applying a close or overwriting unsaved work.
- Account daily closing history lives in portfolio_daily_closes, owner-readable and job-written; portfolio-closes computes snapshots only from covered feed prices independently of pending orders or simulated day. Why: record real closing values without overwriting active student work or inventing history.
