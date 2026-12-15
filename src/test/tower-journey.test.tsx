import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextFloorChecklist, NextStepCard, TowerGraphic } from "@/components/app/EquityTower";
import { towerStatus, type FloorId, type TowerEvidence } from "@/lib/equity-tower";
import { FLOOR_GUIDE } from "@/lib/tower-journey";
import { gateRows, nextStep } from "@/lib/tower-steps";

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

const picks = { watchlist: ["CBA", "WOW", "BHP"], watchlistReasons: 3 };
const tellerEvidence = base({ ...picks, xp: 30 });
const analystEvidence = base({ ...picks, xp: 650, awardKeys: ["lesson:1", "lesson:2", "lesson:3", "lesson:4"], ordersWithThesis: 1 });
const investorEvidence = base({ ...analystEvidence, xp: 1000, awardKeys: ["lesson:1", "lesson:2", "lesson:3", "lesson:4", "lesson:5", "lesson:6"], comparisons: 1 });

const cases: { floor: FloorId; evidence: TowerEvidence; action: string }[] = [
  { floor: 1, evidence: base(), action: "Pick a company you know" },
  { floor: 2, evidence: tellerEvidence, action: "Finish Modules 1 and 2 and pass their quizzes" },
  { floor: 4, evidence: analystEvidence, action: "Compare 2 companies on your Watchlist" },
  { floor: 5, evidence: investorEvidence, action: "Hold 4 or more investments" },
];

describe("Get Started three parts", () => {
  it.each(cases)("Floor $floor shows where you are, one next step and what is next", ({ floor, evidence, action }) => {
    const status = towerStatus(evidence);
    expect(status.floor.id).toBe(floor);
    expect(nextStep(status.next?.id ?? null, evidence, status.xpToNext)?.title).toBe(action);
    const guide = FLOOR_GUIDE[floor];

    const { container } = render(<>
      <TowerGraphic name="Student" status={status} evidence={evidence} openFloor={null} onOpenFloor={vi.fn()} />
      <NextStepCard status={status} evidence={evidence} onTarget={vi.fn()} />
      <NextFloorChecklist status={status} evidence={evidence} />
    </>);
    const part = (n: number) => container.querySelector(`[data-part="${n}"]`);

    expect(container.querySelectorAll("[data-part]")).toHaveLength(3);
    expect(part(1)?.textContent).toContain(`You proved: ${guide.proved}`);
    expect(part(1)?.textContent).toContain(`Now you: ${guide.now}`);
    expect(screen.getByRole("heading", { name: action })).toBeInTheDocument();
    expect(part(2)?.querySelectorAll("button, a")).toHaveLength(1);
    for (const row of gateRows(status.next!.id, evidence)) expect(part(3)?.textContent).toContain(row.label);
    expect(part(3)?.querySelectorAll("button, a")).toHaveLength(0);
  });

  it("a tapped locked floor describes what will be proved without claiming it", () => {
    const status = towerStatus(tellerEvidence);
    const { container } = render(<TowerGraphic name="Student" status={status} evidence={tellerEvidence} openFloor={5} onOpenFloor={vi.fn()} />);
    const detail = container.querySelector("#floor-detail")?.textContent ?? "";
    expect(detail).toContain("To get here you will prove:");
    expect(detail).toContain(FLOOR_GUIDE[5].proved);
  });

  it("the Penthouse turns the next step into today in your portfolio", () => {
    const evidence = base({ xp: 2000, startingFloor: { floor: 7, radarKept: true } });
    const status = towerStatus(evidence);
    render(<NextStepCard status={status} evidence={evidence} onTarget={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Today in your portfolio" })).toBeInTheDocument();
  });
});
