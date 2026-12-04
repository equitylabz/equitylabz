import { useQuery } from "@tanstack/react-query";

/** Base URL of the nightly market feed. Unset means the labelled sample close is shown. */
export const FEED_BASE_URL =
  (import.meta.env["VITE_N8N_FEED_BASE_URL"] as string | undefined) ?? "";

async function fetchFeed(endpoint: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(`${FEED_BASE_URL.replace(/\/$/, "")}/${endpoint}`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Feed ${endpoint} ${res.status}`);
    const body: unknown = await res.json();
    try {
      localStorage.setItem(`equitylabz-feed-${endpoint}`, JSON.stringify(body));
    } catch {
      /* storage full or blocked */
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}
function cached(endpoint: string): unknown {
  try {
    const raw = localStorage.getItem(`equitylabz-feed-${endpoint}`);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

/** Returns live data when the feed answers with a valid payload, else the last good payload, else the sample. */
export function useMarketFeed<T>(endpoint: string, sample: T, valid: (v: unknown) => v is T) {
  const q = useQuery({
    queryKey: ["market-feed", endpoint],
    queryFn: () => fetchFeed(endpoint),
    enabled: FEED_BASE_URL.length > 0,
    retry: 1,
    staleTime: 5 * 60_000,
  });
  if (q.data !== undefined && valid(q.data)) return { data: q.data, source: "live" as const, loading: false };
  const last = cached(endpoint);
  if (valid(last) && (!FEED_BASE_URL || q.isError || q.data !== undefined))
    return { data: last, source: "cached" as const, loading: false };
  return { data: sample, source: "sample" as const, loading: Boolean(FEED_BASE_URL && q.isPending) };
}
