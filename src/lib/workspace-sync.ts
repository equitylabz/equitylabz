/**
 * Decides which copy of a learner's workspace a device opens with.
 *
 * Devices never compare their own clocks. Each device remembers the account
 * version it last matched (`base`) and whether it holds changes that have not
 * reached the account yet (`dirty`).
 */
export type DeviceCopy = { base: string | null; dirty: boolean };
export type LoadChoice = "account" | "upload" | "keep";

export function chooseOnLoad(device: DeviceCopy | null, accountVersion: string | null): LoadChoice {
  // No account copy yet: this device creates it.
  if (accountVersion === null) return "upload";
  // Nothing on this device, or the account moved on since this device last matched it.
  if (!device || device.base !== accountVersion) return "account";
  return device.dirty ? "upload" : "keep";
}

/** Reads the sync markers stored beside a device's saved workspace. */
export function deviceCopy(raw: unknown): DeviceCopy {
  const value = (raw ?? {}) as { base?: unknown; dirty?: unknown };
  return {
    base: typeof value.base === "string" ? value.base : null,
    dirty: value.dirty !== false,
  };
}
