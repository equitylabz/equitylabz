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
import { NextFloorChecklist, TowerGraphic } from "@/components/app/EquityTower";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { demoXp } from "@/lib/demo-engine";
import { CompetitionViews } from "@/components/app/CompetitionViews";
import { type FloorId } from "@/lib/equity-tower";
import { guestTower } from "@/lib/guest-tower";

const searchSchema = z.object({
  rotation: z.string().optional(),
  ticker: z.string().optional(),
  sector: z.string().optional(),
  radarMode: z.string().optional(),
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
  staticData: { sitemap: false },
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
function GuestTowerPreview() {
  const { state } = useDemo();
  const { evidence, status, next } = guestTower(state);
  const [openFloor, setOpenFloor] = useState<FloorId | null | undefined>(undefined);
  return (
    <div className="space-y-8">
      <TowerGraphic name="Mia" status={status} evidence={evidence} openFloor={openFloor} onOpenFloor={setOpenFloor} />
      <section className="rounded-3xl border bg-tone-emerald-soft p-6" aria-label="Your demo next step">
        <p className="text-xs font-semibold uppercase">Your next step · guest progress</p>
        <h2 className="mt-2 text-xl font-bold">{next.title}</h2>
        <p className="mt-2 text-sm">{status.xp} demo XP · {state.watchlist.length} companies watched · session only, not school progress</p>
        <Button asChild className="mt-4">{next.panel ? <Link to="/demo" search={{ panel: next.panel }}>Start</Link> : <Link to="/auth">Sign in to continue</Link>}</Button>
      </section>
      <NextFloorChecklist status={status} evidence={evidence} />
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
        isDemo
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
