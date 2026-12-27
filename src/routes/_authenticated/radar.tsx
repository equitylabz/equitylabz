import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useTower } from "@/hooks/use-tower";
import { useDemo } from "@/components/app/DemoProvider";
import { FLOOR_ICONS } from "@/components/app/EquityTower";
import { RADAR_FLOOR } from "@/lib/equity-tower";
import { pageHead } from "@/lib/head";
import { RadarDemo } from "@/components/app/DemoRadar";

export const Route = createFileRoute("/_authenticated/radar")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { rotation?: string | undefined; ticker?: string | undefined; sector?: string | undefined; radarMode?: string | undefined } => ({
    ...(typeof search["rotation"] === "string" ? { rotation: search["rotation"] } : {}),
    ...(typeof search["ticker"] === "string" ? { ticker: search["ticker"] } : {}),
    ...(typeof search["sector"] === "string" ? { sector: search["sector"] } : {}),
    ...(typeof search["radarMode"] === "string" ? { radarMode: search["radarMode"] } : {}),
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
    <section className="rounded-2xl border-2 border-home-violet/30 bg-home-violet-soft p-8 text-center shadow-card">
      <img src={FLOOR_ICONS[RADAR_FLOOR]} alt="" width={96} height={96} className="mx-auto size-24 rounded-2xl border-2 border-home-violet/30 bg-card object-contain p-1 shadow-card" />
      <h1 className="mt-4 inline-flex items-center gap-2 font-display text-3xl font-extrabold tracking-tight"><Lock className="size-6 text-home-violet" aria-hidden /> ASX Radar is locked</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        Radar opens when you reach Floor {RADAR_FLOOR}, Analyst. You're on {status.floor.name}. Climb the Equity Tower to unlock it.
      </p>
      <Link to="/dashboard" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-home-teal px-6 font-bold text-home-on-navy">See my next step</Link>
    </section>
  );
}
