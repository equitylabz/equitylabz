import { describe, expect, it, vi } from "vitest";
import { continueAfterResponse, findExecutionContext, withExecutionContext } from "@/lib/background.server";

describe("scheduled job keep-alive", () => {
  it("finds the host keep-alive on the fetch argument, the request or its runtime record", () => {
    const waitUntil = vi.fn();
    expect(findExecutionContext({}, { waitUntil })).not.toBeNull();
    expect(findExecutionContext({ waitUntil }, undefined)).not.toBeNull();
    expect(findExecutionContext({ runtime: { cloudflare: { context: { waitUntil } } } }, undefined)).not.toBeNull();
    expect(findExecutionContext({}, undefined)).toBeNull();
  });

  it("answers first only when the host can keep the work alive", async () => {
    const waitUntil = vi.fn();
    const work = vi.fn(async () => undefined);
    expect(withExecutionContext({ waitUntil }, undefined, () => continueAfterResponse(work))).toBe(true);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    expect(withExecutionContext({}, undefined, () => continueAfterResponse(work))).toBe(false);
  });
});
