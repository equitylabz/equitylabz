import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TowerFinale } from "@/components/app/TowerDiscovery";
import { towerStatus, type TowerEvidence } from "@/lib/equity-tower";
vi.mock("@/components/app/DemoProvider", () => ({ useDemo: () => ({ state: { orders: [{ status: "filled", code: "BHP", thesis: "My first saved thesis." }], reflections: {} } }) }));
afterEach(cleanup);
const evidence: TowerEvidence = { source: "account", xp: 1850, awardKeys: [], watchlist: ["BHP"], watchlistReasons: 1, comparisons: 1, ordersWithThesis: 1, holdings: [], pulseDays: [], priceMoveExplanations: 0, weeklyReviews: 2, balancedCloses: 10, recordedCloses: 10, defenseSubmitted: true, latestTotalProfit: null, startingFloor: { floor: 7, radarKept: true } };
const icons = { 1: "", 2: "", 3: "", 4: "", 5: "", 6: "", 7: "" };
describe("Top-floor retrospective", () => {
 it("replays saved evidence, navigates seven floors and can skip", () => {
  render(<TowerFinale status={towerStatus(evidence)} evidence={evidence} icons={icons} />);
  fireEvent.click(screen.getByRole("button", { name: "Replay my Tower journey" }));
  expect(screen.getByText("Your journey · 1 of 7")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("BHP: My first saved thesis.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(screen.getByText("Your journey · 2 of 7")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Skip" }));
  expect(screen.queryByRole("region", { name: "Your Tower journey" })).not.toBeInTheDocument();
 });
 it("does not offer the retrospective below Portfolio Manager", () => {
  const e = { ...evidence, startingFloor: { floor: 6 as const, radarKept: true } };
  render(<TowerFinale status={towerStatus(e)} evidence={e} icons={icons} />);
  expect(screen.queryByRole("button", { name: "Replay my Tower journey" })).not.toBeInTheDocument();
 });
});
