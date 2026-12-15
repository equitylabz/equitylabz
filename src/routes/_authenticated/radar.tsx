import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useTower } from "@/hooks/use-tower";
import { useDemo } from "@/components/app/DemoProvider";
import { FLOOR_ICONS } from "@/components/app/EquityTower";
import { RADAR_FLOOR } from "@/lib/equity-tower";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  validateSearch: (search: Record<string, unknown>): { rotation?: string } => ({
    ...(typeof search["rotation"] === "string" ? { rotation: search["rotation"] } : {}),
  }),
  head: () =>
    pageHead(
      "ASX Conviction Radar",
      "Investigate price direction, market participation and portfolio concentration with end-of-day observations and safe simulated decisions.",
    ),
  component: RadarPage,
});

function RadarPage() {
  const { status } = useTower();
  const { guest } = useDemo();
  if (guest || status.radarUnlocked) return <RadarDemo />;
  return (
    <section className="rounded-[2rem] border-2 border-home-violet/30 bg-home-violet-soft p-8 text-center shadow-card">
      <img src={FLOOR_ICONS[RADAR_FLOOR]} alt="" width={96} height={96} className="mx-auto size-24 opacity-60 grayscale" />
      <h1 className="mt-4 inline-flex items-center gap-2 text-3xl font-bold"><Lock className="size-6 text-home-violet" aria-hidden /> ASX Radar is locked</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        Radar opens when you reach Floor {RADAR_FLOOR}, Analyst. You're on {status.floor.name}. Climb the Equity Tower to unlock it.
      </p>
      <Link to="/dashboard" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-home-teal px-6 font-bold text-home-on-navy">See my next step</Link>
    </section>
  );
}
