import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextFloorChecklist, NextStepCard } from "@/components/app/EquityTower";
import { AccessCard, FloorGuideCard, WelcomeCard } from "@/components/app/TowerJourney";
import { towerStatus, type FloorId, type TowerEvidence } from "@/lib/equity-tower";
import { entryProofLabel, floorWorkLabel, FLOOR_GUIDE } from "@/lib/tower-journey";
import { nextStep } from "@/lib/tower-steps";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
}));

vi.mock("@/components/app/DemoProvider", () => ({
  useDemo: () => ({ setActiveModule: vi.fn() }),
}));

afterEach(cleanup);

const base = (over: Partial<TowerEvidence> = {}): TowerEvidence => ({
  source: "account",
  xp: 0,
  awardKeys: [],
  watchlist: [],
  watchlistReasons: 0,
  comparisons: 0,
  ordersWithThesis: 0,
  holdings: [],
  pulseDays: [],
  priceMoveExplanations: 0,
  weeklyReviews: 0,
  balancedCloses: 0,
  recordedCloses: 0,
  defenseSubmitted: false,
  latestTotalProfit: null,
  ...over,
});

const tellerEvidence = base({
  xp: 150,
  watchlist: ["CBA", "WOW", "BHP"],
  watchlistReasons: 3,
  awardKeys: ["lesson:1"],
});
const analystEvidence = base({
  xp: 650,
  watchlist: ["CBA", "WOW", "BHP"],
  watchlistReasons: 3,
  awardKeys: ["lesson:1", "lesson:2", "lesson:3", "lesson:4"],
  comparisons: 1,
  ordersWithThesis: 1,
  pulseDays: ["2026-12-10", "2026-12-11", "2026-12-14"],
});
const investorEvidence = base({
  xp: 1000,
  watchlist: ["CBA", "WOW", "BHP"],
  watchlistReasons: 3,
  awardKeys: ["lesson:1", "lesson:2", "lesson:3", "lesson:4", "lesson:5", "lesson:6"],
  comparisons: 1,
  ordersWithThesis: 1,
  pulseDays: ["2026-12-10", "2026-12-11", "2026-12-14"],
  priceMoveExplanations: 1,
  holdings: [
    { code: "VAS", sector: "ETF", core: true, etf: true, percent: 10 },
    { code: "CBA", sector: "Financials", core: false, etf: false, percent: 20 },
    { code: "BHP", sector: "Materials", core: false, etf: false, percent: 20 },
    { code: "CSL", sector: "Health Care", core: false, etf: false, percent: 20 },
  ],
});

const cases: { floor: FloorId; evidence: TowerEvidence; action: string }[] = [
  { floor: 1, evidence: base(), action: "Pick a company you know" },
  { floor: 2, evidence: tellerEvidence, action: "Finish Module 2 on core and satellite investing" },
  { floor: 4, evidence: analystEvidence, action: "Hold 4 investments across 3 sectors" },
  { floor: 5, evidence: investorEvidence, action: "Reach 40% core ETF while keeping the 20% cap" },
];

describe("Tower floor direction", () => {
  it.each(cases)("keeps Floor $floor achievements separate from its forward action", ({ floor, evidence, action }) => {
    const status = towerStatus(evidence);
    expect(status.floor.id).toBe(floor);
    expect(nextStep(status.next?.id ?? null, evidence, status.xpToNext)?.title).toBe(action);
    const guide = FLOOR_GUIDE[floor];

    const { container } = render(<>
      <WelcomeCard name="Student" status={status} evidence={evidence} />
      <AccessCard name="Student" status={status} evidence={evidence} />
      <NextFloorChecklist status={status} evidence={evidence} floor={floor} />
      <NextStepCard status={status} evidence={evidence} onTarget={vi.fn()} />
      <FloorGuideCard status={status} onInspect={vi.fn()} />
    </>);
    const card = (step: number) => container.querySelector(`[data-journey-step="${step}"]`)?.textContent ?? "";

    expect(card(1)).toContain(guide.proved);
    expect(card(1)).toContain(guide.learn);
    expect(card(1)).toContain(action);
    expect(card(2)).toContain(`do this next: ${action}`);
    expect(card(4)).toContain(entryProofLabel(floor, status.floor.id));
    expect(card(4)).toContain(floorWorkLabel(floor, status.floor.id));
    expect(card(4)).toContain(guide.proved);
    expect(card(4)).toContain(guide.learn);
    expect(screen.getByRole("heading", { name: action })).toBeInTheDocument();
    expect(card(8)).toContain(guide.proved);
    expect(card(8)).toContain(guide.learn);
    expect(card(8)).not.toContain("Unlocks:");
  });

  it("advances a Teller past completed Module 2 to the comparison", () => {
    const evidence = base({ ...tellerEvidence, awardKeys: ["lesson:1", "lesson:2"] });
    const status = towerStatus(evidence);
    const action = "Compare 2 companies on your Watchlist";
    const { container } = render(<WelcomeCard name="Student" status={status} evidence={evidence} />);

    expect(nextStep(status.next?.id ?? null, evidence, status.xpToNext)?.title).toBe(action);
    expect(container.querySelector('[data-journey-step="1"]')?.textContent).toContain(action);
  });
});
