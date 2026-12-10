# Workflow source
- Keep the sanitized Nightly Close snapshot here and test its symbol coverage against both app catalogs. Why: workflow changes must not silently omit classroom instruments.
- Search Yahoo by company name, match supplied stories independently by ASX identity, and log coverage; never infer announcements from ordinary journalism. Why: ASX-code searches can be empty and search result order is not attribution.

- The nightly watchlist payload retains a bounded daily series of ISO-dated raw Yahoo closes and matching volumes alongside legacy history keys. Why: supports genuine multi-window analysis without breaking existing charts.
