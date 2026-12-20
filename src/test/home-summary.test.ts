import { describe, expect, it } from "vitest";
import { initialDemo } from "@/lib/demo-engine";
import { towerStatus } from "@/lib/equity-tower";
import { evidenceLabel, floorSummary, homeAction, shortcutAccess, topMovers, watchingCounts } from "@/lib/home-summary";
import { buildEvidence, nextStep, type AccountRecords } from "@/lib/tower-steps";

const base: AccountRecords = { xp: 0, awardKeys: [], watchlistReasons: 0, comparisons: 0, priceMoveExplanations: 0, weeklyReviews: 0, recordedCloses: 0, latestTotalProfit: null, defenseSubmitted: false, overrides: [] };
const at = (records: Partial<AccountRecords>, state = initialDemo()) => {
  const evidence = buildEvidence({ ...base, ...records }, state);
  return { evidence, status: towerStatus(evidence) };
};

describe("Home next task follows the Tower", () => {
  it("shows the same task the Tower shows and opens it on Get Started", () => {
    const { evidence, status } = at({});
    const action = homeAction(false, status, evidence);
    expect(action.label).toBe(nextStep(status.next!.id, evidence, status.xpToNext)!.title);
    expect(action).toEqual({ kind: "tower", label: "Pick a company you know", task: "stage0" });
  });
  it("sends a Teller to the module that is their next task", () => {
    const { evidence, status } = at({ xp: 30, watchlistReasons: 3 });
    expect(homeAction(false, status, evidence)).toMatchObject({ kind: "learn", label: "Finish Module 1 and pass its quiz" });
  });
  it("opens the comparison task for an Analyst", () => {
    const { evidence, status } = at({ xp: 700, startingFloor: { floor: 4, radarKept: true } });
    expect(homeAction(false, status, evidence)).toMatchObject({ kind: "tower", task: "compare" });
  });
  it("teachers get the Teacherboard, and the top floor opens the Tower", () => {
    const top = at({ xp: 5000, startingFloor: { floor: 7, radarKept: true } });
    expect(homeAction(true, top.status, top.evidence)).toEqual({ kind: "teacher", label: "Open Teacherboard" });
    expect(homeAction(false, top.status, top.evidence)).toEqual({ kind: "tower", label: "Open the Equity Tower" });
  });
});

describe("Home floor summary", () => {
  it("counts done tasks for the next floor without listing them", () => {
    const fresh = at({});
    expect(floorSummary(fresh.status, fresh.evidence).line).toBe("0 of 1 tasks done for Teller");
    const teller = at({ xp: 30, watchlistReasons: 3 });
    const summary = floorSummary(teller.status, teller.evidence);
    expect(summary.done).toBe(1);
    expect(summary.line).toBe(`1 of ${summary.total} tasks done for Banker`);
    expect(summary.xpLine).toBe("320 XP to Banker");
  });
  it("reports the top floor", () => {
    const top = at({ xp: 5000, startingFloor: { floor: 7, radarKept: true } });
    expect(floorSummary(top.status, top.evidence)).toMatchObject({ line: "Top floor reached", progress: 1 });
  });
});

describe("Home shortcuts respect floor unlocks", () => {
  it("locks Radar below Analyst and hides Competition until a teacher enables it", () => {
    const cadet = shortcutAccess(at({}).status, false);
    expect(cadet).toMatchObject({ radarLocked: true, portfolioEarly: true, competition: false, radarFloor: 4 });
    const analyst = shortcutAccess(at({ xp: 700, startingFloor: { floor: 4, radarKept: true } }).status, false);
    expect(analyst).toMatchObject({ radarLocked: false, portfolioEarly: false, competition: false });
    const enabled = shortcutAccess(at({ overrides: [{ kind: "competition" }] }).status, false);
    expect(enabled.competition).toBe(true);
  });
});

describe("Home market figures", () => {
  const universe = [
    { code: "AAA", name: "A", etf: false },
    { code: "BBB", name: "B", etf: true },
    { code: "CCC", name: "C", etf: false },
    { code: "DDD", name: "D", etf: false },
  ];
  it("ranks the largest moves in either direction and skips uncovered tickers", () => {
    const movers = topMovers({ AAA: { change: 1.2 }, BBB: { change: -4.5 }, DDD: { change: 0.3 }, ZZZ: { change: 9 } }, universe);
    expect(movers.map((m) => m.code)).toEqual(["BBB", "AAA", "DDD"]);
    expect(movers[0]).toMatchObject({ etf: true, change: -4.5 });
  });
  it("never labels evidence as live", () => {
    expect([evidenceLabel("live"), evidenceLabel("cached"), evidenceLabel("sample")]).toEqual(["Connected close", "Saved close", "Sample data"]);
  });
  it("splits the watchlist into companies and ETFs", () => {
    expect(watchingCounts(["AAA", "BBB", "QQQ"], universe)).toEqual({ companies: 1, etfs: 1 });
  });
});
