import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { DemoProvider, useDemo } from "@/components/app/DemoProvider";
import { TeacherDemo, ParentDemo } from "@/components/app/ClassroomViews";
import { ComplianceBar } from "@/components/app/ComplianceBar";
import { BrandMark } from "@/components/app/BrandMark";
import { CertificateBanner, ModuleList } from "@/components/app/LessonPreview";
import { WatchlistDemo } from "@/components/app/DemoTrading";
import { PortfolioDemo } from "@/components/app/PortfolioDemo";
import { RadarDemo } from "@/components/app/DemoRadar";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { demoXp } from "@/lib/demo-engine";
import { FloatingCoachButton, SimulationCoachDrawer } from "@/components/app/SimulationCoachDrawer";
import { EquityCoachPage } from "@/components/app/EquityCoachPage";
import { CoachSetupPage } from "@/components/app/CoachSetupPage";

const searchSchema = z.object({
  cohort: z
    .string()
    .regex(/^\d{6}$/)
    .optional()
    .catch(undefined),
  panel: z
    .enum(["student", "teacher", "parent", "portfolio", "watchlist", "radar", "lessons", "coach", "coach-setup"])
    .catch("student"),
});
export const Route = createFileRoute("/demo")({
  validateSearch: searchSchema,
  head: () =>
    pageHead(
      "Classroom guest demo",
      "Explore fictional student learning, practice trading, Teacherboard and Parent Companion without an account.",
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
        <header className="flex flex-wrap items-center justify-between gap-3">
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
              ["lessons", "Learn"],
              ["portfolio", "Portfolio"],
              ["watchlist", "Watchlist"],
              ["radar", "ASX Radar"],
              ["coach", "Equity Coach"],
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
        ) : panel === "radar" ? (
          <RadarDemo />
        ) : panel === "coach" ? (
          <EquityCoachPage />
        ) : panel === "coach-setup" ? (
          <CoachSetupPage />
        ) : (
          <>
            <CertificateBanner />
            <ModuleList />
          </>
        )}
      </main>
      {role === "student" ? <FloatingCoachButton /> : null}
      <SimulationCoachDrawer />
    </div>
  );
}
