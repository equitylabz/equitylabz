# Workflow source
- Keep the sanitized Nightly Close snapshot here and test its symbol coverage against both app catalogs. Why: workflow changes must not silently omit classroom instruments.
- Search Yahoo by company name, match supplied stories independently by ASX identity, and log coverage; never infer announcements from ordinary journalism. Why: ASX-code searches can be empty and search result order is not attribution.
- Retain up to five independently matched Yahoo stories per ticker for thirty days, keeping only genuinely supplied excerpts; announcement output is paused. Why: quiet tickers retain dated news without boilerplate masquerading as reporting or a disclosure subscription.

- The nightly watchlist payload retains a bounded daily series of ISO-dated raw Yahoo closes and matching volumes alongside legacy history keys. Why: supports genuine multi-window analysis without breaking existing charts.
- Keep the sanitized ASX Company Profiles snapshot here and test its ticker builder against the complete Watchlist catalogue and recorded portfolio holdings. Why: profile sync must not silently revert to a limited test universe or omit classroom instruments.
