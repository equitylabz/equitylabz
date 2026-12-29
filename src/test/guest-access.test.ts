import { describe, expect, it } from "vitest";
import { showcaseLocked, guestWorkspaceUpdate, type ShowcaseArea } from "@/lib/guest-access";
import { MODULES } from "@/lib/modules";
import { initialDemo, recordScore } from "@/lib/demo-engine";
import { recordActivity } from "@/lib/decks/learning-activities";
import { guestTower } from "@/lib/guest-tower";

describe("guest showcase restrictions across presentation roles", () => {
  it("opens only displayed Module 1 for guests", () => {
    for (const m of MODULES) expect(showcaseLocked(true, "module", m.n)).toBe(m.position !== 1);
  });
  it.each<ShowcaseArea>(["guide", "key", "trade", "rotation", "certificate-export", "evidence-export", "feedback-export"])("locks %s for guests but leaves account access unchanged", (area) => {
    expect(showcaseLocked(true, area, 1)).toBe(true);
    expect(showcaseLocked(false, area, 1)).toBe(false);
  });
  it("does not lock any signed-in module", () => {
    for (const m of MODULES) expect(showcaseLocked(false, "module", m.n)).toBe(false);
  });
  it("prevents every guest order and portfolio mutation while accepting session learning", () => {
    const previous = initialDemo();
    const next = guestWorkspaceUpdate(previous, { ...recordScore(previous, 1, 2), cash: 0, holdings: { CBA: 10 }, orders: [{id:"guest",code:"CBA",side:"buy",quantity:10,thesis:"A sample thesis.",quadrant:"Steady Uptrend",status:"filled",placedDay:0}] });
    expect(next.cash).toBe(10000); expect(next.holdings).toEqual({}); expect(next.orders).toEqual([]); expect(next.scores["1"]).toBe(2);
  });
});
describe("guest Tower progress", () => {
  it("shows actual session XP without turning it into school evidence", () => {
    const s = recordActivity(recordScore(initialDemo(), 1, 2),1,"quick");
    const result = guestTower(s);
    expect(result.status.xp).toBe(150); expect(result.evidence.source).toBe("sample"); expect(result.status.done).toEqual([]); expect(result.status.floor.id).toBe(1);
  });
  it("moves the guest next action from Watchlist to Module 1 to sign-in", () => {
    expect(guestTower(initialDemo()).next.panel).toBe("watchlist");
    const picked = {...initialDemo(), watchlist:["CBA","BHP","WOW"]};
    expect(guestTower(picked).next.panel).toBe("lessons");
    expect(guestTower(recordScore(picked,1,2)).next.panel).toBeNull();
  });
});
