import { QueryClient } from "@tanstack/react-query";
import { AuthRetryableFetchError, AuthSessionMissingError } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUser, from } = vi.hoisted(() => ({ getUser: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser }, from } }));

import { accountQuery, AccountSessionError } from "@/hooks/use-account";

beforeEach(() => {
  vi.resetAllMocks();
  from.mockImplementation((table: string) => ({
    select: () => ({
      eq: () => table === "profiles"
        ? { maybeSingle: async () => ({ data: { handle: "Learner", xp: 0, class_id: null }, error: null }) }
        : Promise.resolve({ data: [{ role: "student" }], error: null }),
    }),
  }));
});

describe("Account session recovery", () => {
  it("retries a connection failure without treating a signed-in learner as signed out", async () => {
    getUser.mockResolvedValueOnce({ data: { user: null }, error: new AuthRetryableFetchError("Failed to fetch", 0) })
      .mockResolvedValueOnce({ data: { user: { id: "learner-id", email: "learner@example.test" } }, error: null });
    const client = new QueryClient();
    const account = await client.ensureQueryData({ ...accountQuery, retryDelay: 0 });
    expect(account.userId).toBe("learner-id");
    expect(account.roles).toEqual(["student"]);
    expect(getUser).toHaveBeenCalledTimes(2);
    client.clear();
  });

  it("identifies an absent session immediately without fetching private account data", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: new AuthSessionMissingError() });
    const client = new QueryClient();
    await expect(client.ensureQueryData({ ...accountQuery, retryDelay: 0 })).rejects.toBeInstanceOf(AccountSessionError);
    expect(getUser).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
    client.clear();
  });

  it("preserves a persistent network failure rather than mislabelling it as a missing session", async () => {
    const error = new AuthRetryableFetchError("Failed to fetch", 0);
    getUser.mockResolvedValue({ data: { user: null }, error });
    const client = new QueryClient();
    await expect(client.ensureQueryData({ ...accountQuery, retryDelay: 0 })).rejects.toBe(error);
    expect(getUser).toHaveBeenCalledTimes(3);
    expect(from).not.toHaveBeenCalled();
    client.clear();
  });
});