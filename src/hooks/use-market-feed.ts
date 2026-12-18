import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { readMarketFeed } from "@/lib/market-feed.functions";
import { MARKET_FEED_REFRESH } from "@/lib/market-feed-refresh";
import { useDemo } from "@/components/app/DemoProvider";

/** Base URL of the nightly market feed. Unset means the labelled sample close is shown. */
export const FEED_BASE_URL =
  (import.meta.env["VITE_N8N_FEED_BASE_URL"] as string | undefined) ?? "";

function cached(endpoint: string): unknown {
  try {
    const raw = localStorage.getItem(`equitylabz-feed-${endpoint}`);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

/** Returns live data when the feed answers with a valid payload, else the last good payload (also while loading), else the sample. */
export function useMarketFeed<T>(endpoint: "index" | "sectors" | "pulse" | "watchlist" | "portfolio", sample: T, valid: (v: unknown) => v is T) {
  const read = useServerFn(readMarketFeed);
  const { guest } = useDemo();
  const [last, setLast] = useState<unknown>();
  useEffect(() => { setLast(guest ? undefined : cached(endpoint)); }, [endpoint, guest]);
  const q = useQuery({
    queryKey: ["market-feed", endpoint],
    queryFn: async () => {
      const body: unknown = JSON.parse(await read({ data: { endpoint } }));
      if (!valid(body)) throw new Error(`Invalid ${endpoint} market payload`);
      try { localStorage.setItem(`equitylabz-feed-${endpoint}`, JSON.stringify(body)); } catch { /* blocked storage */ }
      return body;
    },
    enabled: !guest && FEED_BASE_URL.length > 0,
    retry: 1,
    ...MARKET_FEED_REFRESH,
  });
  if (guest) return { data: sample, source: "sample" as const, loading: false };
  if (q.data !== undefined && valid(q.data)) return { data: q.data, source: "live" as const, loading: false };
  // While the fresh close is still arriving, the last good close beats fictional sample figures.
  if (valid(last))
    return { data: last, source: "cached" as const, loading: Boolean(FEED_BASE_URL && q.isPending) };
  return { data: sample, source: "sample" as const, loading: Boolean(FEED_BASE_URL && q.isPending) };
}
