import { AsyncLocalStorage } from "node:async_hooks";

type ExecutionContext = { waitUntil: (work: Promise<unknown>) => void };
const store = new AsyncLocalStorage<ExecutionContext>();

function isExecutionContext(value: unknown): value is ExecutionContext {
  return typeof value === "object" && value !== null && typeof (value as { waitUntil?: unknown }).waitUntil === "function";
}

/** Called once per request by src/server.ts so handlers can reach the host's keep-alive. */
export function withExecutionContext<T>(ctx: unknown, run: () => T): T {
  return isExecutionContext(ctx) ? store.run(ctx, run) : run();
}

/**
 * Lets work continue after the response is sent. The scheduler stops waiting after 5 seconds and
 * the host then cancels an unfinished handler, so a longer scheduled job must answer first.
 * Returns false where the host offers no keep-alive; the caller then awaits the work itself.
 */
export function continueAfterResponse(work: () => Promise<unknown>): boolean {
  const ctx = store.getStore();
  if (!ctx) return false;
  ctx.waitUntil(work().catch((error: unknown) => console.error("Background job failed:", error instanceof Error ? error.message : "unknown error")));
  return true;
}
