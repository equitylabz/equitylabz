import { AsyncLocalStorage } from "node:async_hooks";

type ExecutionContext = { waitUntil: (work: Promise<unknown>) => void };
const store = new AsyncLocalStorage<ExecutionContext>();

function isExecutionContext(value: unknown): value is ExecutionContext {
  return typeof value === "object" && value !== null && typeof (value as { waitUntil?: unknown }).waitUntil === "function";
}

/**
 * The host hands its keep-alive over in one of three places depending on how the request reached
 * the entry: the third fetch argument, the request itself, or the request's runtime record.
 */
export function findExecutionContext(request: unknown, ctx: unknown): ExecutionContext | null {
  if (isExecutionContext(ctx)) return ctx;
  if (isExecutionContext(request)) {
    const waitUntil = request.waitUntil;
    return { waitUntil: work => waitUntil.call(request, work) };
  }
  const runtime = (request as { runtime?: { cloudflare?: { context?: unknown } } } | null)?.runtime;
  const hostContext = runtime?.cloudflare?.context;
  return isExecutionContext(hostContext) ? hostContext : null;
}

/** Called once per request by src/server.ts so handlers can reach the host's keep-alive. */
export function withExecutionContext<T>(request: unknown, ctx: unknown, run: () => T): T {
  const found = findExecutionContext(request, ctx);
  return found ? store.run(found, run) : run();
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
