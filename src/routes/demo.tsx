import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { DemoProvider, useDemo } from "@/components/app/DemoProvider";
import { TeacherDemo, ParentDemo } from "@/components/app/ClassroomViews";
import { ComplianceBar } from "@/components/app/ComplianceBar";
import { BrandMark } from "@/components/app/BrandMark";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";
import { WatchlistDemo } from "@/components/app/DemoTrading";
import { PortfolioDemo } from "@/components/app/PortfolioDemo";
import { RadarDemo } from "@/components/app/DemoRadar";
import { NextFloorChecklist, NextStepCard, TowerGraphic } from "@/components/app/EquityTower";
import { AccessCard, FloorGuideCard, GuestActionCard, GuestMarketCard, WelcomeCard, XpBadgesCard } from "@/components/app/TowerJourney";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { demoXp } from "@/lib/demo-engine";
import { CompetitionViews } from "@/components/app/CompetitionViews";
import { towerStatus, type FloorId, type TowerEvidence } from "@/lib/equity-tower";

const searchSchema = z.object({
  rotation: z.string().optional(),
  cohort: z
    .string()
    .regex(/^\d{6}$/)
    .optional()
    .catch(undefined),
  panel: z
    .enum(["student", "teacher", "parent", "portfolio", "watchlist", "radar", "lessons", "competition", "tower"])
    .catch("tower"),
});
export const Route = createFileRoute("/demo")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Classroom guest demo",
      "Explore the sample Equity Tower, fictional student learning, practice trading, Teacherboard and Parent Companion without an account.",
    ),
  component: GuestDemo,
});
function GuestDemo() {
  return (
    <DemoProvider userId="public-guest" guest>
      <GuestWorkspace />
    </DemoProvider>
  );
}
const GUEST_TOWER_EVIDENCE: TowerEvidence = {
  source: "sample",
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
};
const GUEST_TOWER_STATUS = towerStatus(GUEST_TOWER_EVIDENCE);

function GuestTowerPreview() {
  const [openFloor, setOpenFloor] = useState<FloorId | null>(null);
  const inspect = (floor: FloorId) => {
    setOpenFloor(floor);
    window.setTimeout(() => document.getElementById("floor-inspection")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }), 50);
  };
  return (
    <div className="space-y-8">
      <p className="rounded-2xl border bg-secondary p-4 text-sm font-semibold text-primary">Mia's sample journey · explore every card and floor without saving progress.</p>
      <WelcomeCard name="Mia" status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} />
      <AccessCard name="Mia" status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} />
      <TowerGraphic status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} openFloor={openFloor} onOpenFloor={(floor) => floor ? inspect(floor) : setOpenFloor(null)} />
      <NextFloorChecklist status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} floor={openFloor ?? 2} reveal={openFloor !== null} />
      <NextStepCard status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} onTarget={() => document.getElementById("guest-action")?.scrollIntoView({ behavior: "smooth", block: "start" })} />
      <div id="guest-action" className="scroll-mt-6"><GuestActionCard /></div>
      <XpBadgesCard status={GUEST_TOWER_STATUS} evidence={GUEST_TOWER_EVIDENCE} />
      <FloorGuideCard status={GUEST_TOWER_STATUS} onInspect={inspect} />
      <GuestMarketCard />
    </div>
  );
}
function GuestWorkspace() {
  const { panel, cohort } = Route.useSearch();
  const navigate = useNavigate();
  const { state } = useDemo();
  const role = panel === "teacher" ? "teacher" : panel === "parent" ? "parent" : "student";
  return (
    <div className="min-h-screen">
      <ComplianceBar
        view={role}
        onViewChange={(view) => navigate({ to: "/demo", search: { panel: view } })}
      />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-card">
          <div className="flex items-center gap-3">
            <BrandMark size={64} />
            <div>
              <h1 className="text-xl font-bold">Equitylabz guest classroom</h1>
              <p className="text-xs text-muted-foreground">
                Fictional data · {demoXp(state)} demo XP · cleared when you leave or reload
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link to="/auth">Sign in</Link>
          </Button>
        </header>
        <nav className="flex flex-wrap gap-2" aria-label="Guest classroom menu">
          {(
            [
              ["tower", "Get Started"],
              ["lessons", "Equity Literacy"],
              ["portfolio", "Portfolio"],
              ["watchlist", "Watchlist"],
              ["radar", "ASX Radar"],
              ["competition", "Competition"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              variant={
                panel === value || (panel === "student" && value === "lessons")
                  ? "default"
                  : "outline"
              }
              onClick={() => navigate({ to: "/demo", search: { panel: value } })}
            >
              {label}
            </Button>
          ))}
        </nav>
        {cohort ? (
          <p className="border-y bg-tone-sky-soft px-3 py-3 text-sm text-tone-sky">
            Sample invitation code: {cohort}. This opens a fictional preview only, not a real class
            enrolment.
          </p>
        ) : null}
        {panel === "teacher" ? (
          <TeacherDemo />
        ) : panel === "parent" ? (
          <ParentDemo />
        ) : panel === "portfolio" ? (
          <PortfolioDemo />
        ) : panel === "watchlist" ? (
          <WatchlistDemo />
        ) : panel === "competition" ? (
          <CompetitionViews xp={demoXp(state)} />
        ) : panel === "radar" ? (
          <RadarDemo />
        ) : panel === "tower" ? (
          <GuestTowerPreview />
        ) : (
          <>
            <CertificateBanner />
            <ModuleList />
          </>
        )}
      </main>
    </div>
  );
}
