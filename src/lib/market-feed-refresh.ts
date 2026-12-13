/** End-of-day data does not need minute-by-minute polling. Shared by every feed. */
export const MARKET_FEED_REFRESH = {
  staleTime: 30 * 60_000,
  gcTime: 60 * 60_000,
  refetchInterval: 30 * 60_000,
  refetchIntervalInBackground: false,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
} as const;

/** Session re-confirmation must not invalidate an unchanged, still-fresh feed. */
export function refreshOnSessionChange(query: {
  queryKey: readonly unknown[];
  isStaleByTime: (staleTime: number) => boolean;
}): boolean {
  return query.queryKey[0] !== "market-feed" || query.isStaleByTime(MARKET_FEED_REFRESH.staleTime);
}