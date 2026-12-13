import { focusManager, QueryClient, QueryObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MARKET_FEED_REFRESH, refreshOnSessionChange } from "@/lib/market-feed-refresh";

describe("End-of-day feed request frequency", () => {
  let client: QueryClient;
  const unsubscribers: (() => void)[] = [];

  beforeEach(() => {
    vi.useFakeTimers();
    focusManager.setFocused(true);
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.mount();
  });

  afterEach(() => {
    unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
    client.unmount();
    client.clear();
    focusManager.setFocused(undefined);
    vi.useRealTimers();
  });

  function observe(queryFn: () => Promise<string>) {
    const observer = new QueryObserver(client, {
      queryKey: ["market-feed", "index"], queryFn, ...MARKET_FEED_REFRESH,
    });
    unsubscribers.push(observer.subscribe(() => {}));
    return observer;
  }

  it("loads on opening, then avoids minute-by-minute requests", async () => {
    const read = vi.fn(async () => "saved close");
    observe(read);
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(29 * 60_000);
    expect(read).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("reuses a fresh feed when another page opens the same endpoint", async () => {
    const read = vi.fn(async () => "saved close");
    observe(read);
    await vi.advanceTimersByTimeAsync(0);
    unsubscribers.pop()?.();
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    observe(read);
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("does not re-read fresh data on every window focus", async () => {
    const read = vi.fn(async () => "saved close");
    observe(read);
    await vi.advanceTimersByTimeAsync(0);
    focusManager.setFocused(false);
    await vi.advanceTimersByTimeAsync(60_000);
    focusManager.setFocused(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("pauses hidden-window polling and refreshes stale data on return", async () => {
    const read = vi.fn(async () => "saved close");
    observe(read);
    await vi.advanceTimersByTimeAsync(0);
    focusManager.setFocused(false);
    await vi.advanceTimersByTimeAsync(60 * 60_000);
    expect(read).toHaveBeenCalledTimes(1);
    focusManager.setFocused(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("session re-confirmation preserves fresh feeds but still invalidates account data", async () => {
    const read = vi.fn(async () => "saved close");
    observe(read);
    client.setQueryData(["account"], { handle: "student" });
    await vi.advanceTimersByTimeAsync(0);
    await client.invalidateQueries({ predicate: refreshOnSessionChange });
    expect(read).toHaveBeenCalledTimes(1);
    expect(client.getQueryState(["account"])?.isInvalidated).toBe(true);
    focusManager.setFocused(false);
    await vi.advanceTimersByTimeAsync(31 * 60_000);
    await client.invalidateQueries({ predicate: refreshOnSessionChange });
    expect(read).toHaveBeenCalledTimes(2);
  });
});