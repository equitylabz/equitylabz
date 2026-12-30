import { gateProgress } from "@/lib/tower-steps";
import { useState, type ReactNode } from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextFloorChecklist, NextStepCard, TowerGraphic } from "@/components/app/EquityTower";
import { towerStatus, type FloorId, type TowerEvidence } from "@/lib/equity-tower";
import { briefingAction, briefingRows, FLOOR_BRIEFINGS, lockedFloorNote } from "@/lib/tower-journey";
import { gateRows, nextStep } from "@/lib/tower-steps";

const location = vi.hoisted(() => ({ hash: "" }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, id, children }: { to: string; id?: string; children: ReactNode }) => <a id={id} href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
  useLocation: () => location.hash,
}));

vi.mock("@/components/app/DemoProvider", () => ({
  useDemo: () => ({ setActiveModule: vi.fn() }),
}));

afterEach(() => { cleanup(); location.hash = ""; vi.unstubAllGlobals(); });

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
const analystEvidence = base({ ...picks, xp: 650, awardKeys: ["lesson:1", "lesson:2", "lesson:6", "lesson:5"], ordersWithThesis: 1 });
const investorEvidence = base({ ...analystEvidence, xp: 1000, awardKeys: ["lesson:1", "lesson:2", "lesson:6", "lesson:5", "lesson:3", "lesson:7"], comparisons: 1 });

const cases: { floor: FloorId; evidence: TowerEvidence; action: string }[] = [
  { floor: 1, evidence: base(), action: "Pick a company you know" },
  { floor: 2, evidence: tellerEvidence, action: "Finish Module 1 and pass its quiz" },
  { floor: 4, evidence: analystEvidence, action: "Compare 2 companies on your Watchlist" },
  { floor: 5, evidence: investorEvidence, action: "Hold 4 or more investments" },
];

describe("Get Started three parts", () => {
  it.each(cases)("Floor $floor shows where you are, one next step and what is next", ({ floor, evidence, action }) => {
    const status = towerStatus(evidence);
    expect(status.floor.id).toBe(floor);
    expect(nextStep(status.next?.id ?? null, evidence, status.xpToNext)?.title).toBe(action);
    const { container } = render(<>
      <TowerGraphic name="Student" status={status} evidence={evidence} openFloor={undefined} onOpenFloor={vi.fn()} />
      <NextStepCard status={status} evidence={evidence} onTarget={vi.fn()} />
      <NextFloorChecklist status={status} evidence={evidence} />
    </>);
    const part = (n: number) => container.querySelector(`[data-part="${n}"]`);

    expect(container.querySelectorAll("[data-part]")).toHaveLength(3);
    // The student's own floor is open by default, right under its pill, and is the only one open.
    expect(container.querySelectorAll('[data-part="1"] button[aria-expanded="true"][aria-controls^="floor-brief-"]')).toHaveLength(1);
    const brief = within(container.querySelector<HTMLElement>(`#floor-brief-${floor}`)!);
    expect(brief.getByText(FLOOR_BRIEFINGS[floor].who)).toBeInTheDocument();
    expect(brief.getByRole("button", { name: `Start: ${action}` })).toBeEnabled();
    expect(screen.getByRole("heading", { name: action })).toBeInTheDocument();
    expect(part(2)?.querySelectorAll("button, a")).toHaveLength(1);
    for (const row of gateRows(status.next!.id, evidence)) expect(part(3)?.textContent).toContain(row.label);
    expect(part(3)?.querySelectorAll("button, a")).toHaveLength(0);
  });

  it("floors above the student's own stay closed: a tap only says what opens them", () => {
    const status = towerStatus(tellerEvidence);
    const { container } = render(<TowerGraphic name="Student" status={status} evidence={tellerEvidence} openFloor={3} onOpenFloor={vi.fn()} />);
    const next = container.querySelector("#floor-brief-3")?.textContent ?? "";
    expect(next).toBe("Banker is closed for now. Finish every Teller task and reach 350 XP to open it.");
    expect(container.querySelectorAll("#floor-brief-3 button, #floor-brief-3 a")).toHaveLength(0);
    expect(lockedFloorNote(5, status)).toBe("Investor is closed for now. Floors open one at a time, so finish your Teller tasks first.");
    expect(container.querySelector("#floor-brief-2")?.textContent).toBe("");
  });

  it("the Junior Cadet briefing lists exactly the task that opens Teller, and welcomes only a Cadet", () => {
    const cadet = base();
    const status = towerStatus(cadet);
    expect(briefingRows(1, status, cadet).map((r) => [r.label, r.state])).toEqual([
      ["Earn 30 XP in total", "needed"],
      ["Add 3 companies you know to your Watchlist", "needed"],
    ]);
    const { container, unmount } = render(<TowerGraphic name="Student" status={status} evidence={cadet} openFloor={1} onOpenFloor={vi.fn()} />);
    expect(container.querySelector("#floor-brief-1")?.textContent).toContain("Welcome to the Equity Tower!");
    unmount();
    const teller = render(<TowerGraphic name="Student" status={towerStatus(tellerEvidence)} evidence={tellerEvidence} openFloor={1} onOpenFloor={vi.fn()} />);
    const brief = teller.container.querySelector<HTMLElement>("#floor-brief-1")!;
    expect(brief.textContent).not.toContain("Welcome to the Equity Tower!");
    expect(within(brief).getByText("Floor complete")).toBeInTheDocument();
    expect(within(brief).getByRole("button", { name: "Revisit this floor's tasks" })).toBeEnabled();
  });

  it("each module is its own row and a kept floor never claims tasks that were not done", () => {
    const kept = base({ xp: 700, startingFloor: { floor: 4, radarKept: true } });
    const status = towerStatus(kept);
    expect(status.floor.id).toBe(4);
    const teller = briefingRows(2, status, kept);
    expect(teller.map((r) => r.label)).toEqual(["Earn 350 XP in total", "Finish Module 1 and pass its quiz", "Finish Module 2 and pass its quiz", "Give a reason for each of your 3 picks"]);
    expect(teller.map((r) => r.state)).toEqual(["done", "past", "past", "past"]);
    expect(briefingRows(7, status, kept)).toEqual([]);
  });

  it("sample evidence never ticks a briefing row and its button asks for sign-in", () => {
    const sample = base({ source: "sample", watchlist: ["CBA", "WOW", "BHP"], watchlistReasons: 3, xp: 500 });
    const status = towerStatus(sample);
    expect(briefingRows(1, status, sample).every((r) => r.state === "sample")).toBe(true);
    expect(briefingAction(1, status, sample)).toEqual({ kind: "signin", label: "Sign in to start this floor" });
    expect(briefingAction(2, status, sample).kind).toBe("locked");
  });

  it("the Penthouse turns the next step into today in your portfolio", () => {
    const evidence = base({ xp: 2000, startingFloor: { floor: 7, radarKept: true } });
    const status = towerStatus(evidence);
    render(<NextStepCard status={status} evidence={evidence} onTarget={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Today in your portfolio" })).toBeInTheDocument();
  });
  it("counts every ETF held toward the 40% task", () => {
    const e = base({ holdings: [
      { code: "ATOM", sector: "Infrastructure", etf: true, core: false, percent: 9 },
      { code: "VAS", sector: "Australian Shares", etf: true, core: true, percent: 12 },
    ] });
    const text = gateProgress("core-40", e);
    expect(text).toContain("21.0% in ETFs · 40% needed");
    expect(text).toContain("Every ETF you hold counts");
  });
});


describe("slide 15 current-floor handoff", () => {
  it.each(["account", "sample"] as const)("opens and focuses the %s current-floor action", async (source) => {
    location.hash = "tower-next-task";
    const scroll = vi.fn();
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => window.setTimeout(() => cb(0), 0));
    vi.stubGlobal("cancelAnimationFrame", window.clearTimeout);
    const original = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = scroll;
    const evidence = source === "account" ? tellerEvidence : base({ source: "sample" });
    const status = towerStatus(evidence);
    function ReturnTower() {
      const [open, setOpen] = useState<FloorId | null>(null);
      return <TowerGraphic name="Student" status={status} evidence={evidence} openFloor={open} onOpenFloor={setOpen} />;
    }
    try {
      render(<ReturnTower />);
      const action = source === "account"
        ? screen.getByRole("button", { name: "Start: Finish Module 1 and pass its quiz" })
        : screen.getByRole("link", { name: "Sign in to start this floor" });
      await waitFor(() => expect(action).toHaveFocus());
      expect(scroll).toHaveBeenCalledWith({ behavior: "instant", block: "center" });
      expect(screen.getByRole("region", { name: `Floor ${status.floor.id} · ${status.floor.name}` })).toHaveAttribute("aria-hidden", "false");
    } finally {
      HTMLElement.prototype.scrollIntoView = original;
    }
  });
});
