import { MODULES } from "./modules";
export type ShowcaseArea = "module" | "guide" | "key" | "trade" | "rotation" | "certificate-export" | "evidence-export" | "feedback-export";
/** Presentation roles never bypass the guest showcase restrictions. */
export function showcaseLocked(guest: boolean, area: ShowcaseArea, n?: number) {
  return guest && (area !== "module" || MODULES.find((m) => m.n === n)?.position !== 1);
}

import type { DemoState } from "./demo-engine";
/** Last-line guard for all guest order entry points; learning/watchlist edits remain session-local. */
export function guestWorkspaceUpdate(previous: DemoState, proposed: DemoState): DemoState {
  return { ...proposed, cash: previous.cash, holdings: previous.holdings, orders: previous.orders };
}
