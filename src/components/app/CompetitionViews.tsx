import { useState } from "react";
import { Trophy, School, FileCheck2, GraduationCap, Check, Circle, Info, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { useDefense } from "@/hooks/use-defense";
import { selectedCohort } from "@/lib/education-ecosystem";
import { championshipGates, pointsToPass, rankCompetitors, sampleCompetitors, scoreFor, simulationMetrics, stateFinalists, type Competitor } from "@/lib/competition";
import { TierMedallion } from "./BrandIcons";
import { PortfolioDefense } from "./PortfolioDefense";
import { SponsorshipHub } from "./SponsorshipHub";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { floorForXp } from "@/lib/equity-tower";

export function CompetitionViews({ xp = 0 }: { xp?: number }) {
  const { state, education, guest } = useDemo();
  const defense = useDefense();
  const [tab, setTab] = useState("class");
  const cohort = selectedCohort(education);
  const metrics = simulationMetrics(state);
  // Presentation acknowledgements can never verify consent or unlock a real final.
  const gates = championshipGates({ parentConsentVerified: false, corePercent: metrics.corePercent, theses: metrics.theses, mastery: metrics.mastery, capBreach: metrics.capBreach });
  const player: Competitor = { id: "your-simulation", handle: "Your_simulation", school: cohort?.school ?? "Demo school", cohortId: cohort?.id ?? "coast-10", region: "FNQ", riskReturn: metrics.riskReturn, diversification: metrics.diversification, mastery: metrics.mastery, xp, eligible: gates.eligible, defenseSubmitted: Boolean(defense.saved) };
  const all = [...sampleCompetitors(education.cohorts), player];
  const classRows = rankCompetitors(all.filter((s) => s.cohortId === player.cohortId));
  const schoolRows = rankCompetitors(all.filter((s) => s.school === player.school));
  const finalists = stateFinalists(all);
  const rows = tab === "school" ? schoolRows : tab === "state" ? finalists : classRows;
  const standingRows = tab === "state" ? rankCompetitors(all) : rows;
  const rank = standingRows.findIndex((s) => s.id === player.id);
  const above = rank > 0 ? standingRows[rank - 1] : undefined;
  const points = above ? pointsToPass(player, above) : 0;
  const score = scoreFor(player);
  return <TooltipProvider><div className="space-y-6">
    {guest ? <p className="rounded-xl border bg-tone-violet-soft p-3 text-sm font-semibold">Concept preview — not open</p> : null}
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-tone-teal" /><span>Fictional schools & opponents · Your device-local simulation · Proposed scoring rules</span></div>
    <section className="sticky top-0 z-10 rounded-2xl border bg-card-strong px-4 py-4 shadow-card backdrop-blur-xl" aria-label="Your standing">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"><div className="flex min-w-0 items-center gap-3"><TierMedallion tier={medallionTier(xp)} label={`${floorForXp(xp).name} medallion`} /><div className="min-w-0"><p className="text-xs font-semibold uppercase text-tone-teal">Your standing · simulation</p><p className="mt-1 text-lg font-bold">{tab === "state" ? "Not qualified" : `Rank ${rank + 1} of ${rows.length}`}</p><p className="mt-1 text-xs text-muted-foreground">{tab === "state" ? "Verified consent is not available yet." : above ? `${points.toFixed(2)} more points to pass ${above.handle}.` : "Highest score in this sample comparison."}</p></div></div><div><p className="text-xs text-muted-foreground">Balanced Mastery</p><p className="mt-1 font-mono text-3xl font-bold tabular-nums text-tone-violet">{score.total.toFixed(2)}<span className="text-sm font-normal text-muted-foreground"> / 100</span></p></div><div className="flex items-center"><ScoreExplainer /></div></div>
      <div className="mt-4 grid grid-cols-3 gap-3">{[{ label: "Return · 50%", value: score.components.riskReturn, max: 50, tone: "text-tone-sky" }, { label: "Diversity · 30%", value: score.components.diversification, max: 30, tone: "text-tone-teal" }, { label: "Mastery · 20%", value: score.components.mastery, max: 20, tone: "text-tone-violet" }].map((s) => <div key={s.label}><div className="flex flex-wrap items-center justify-between gap-1 text-xs"><span className={s.tone}>{s.label}</span><span className="font-semibold">{s.value.toFixed(2)} / {s.max}</span></div><Progress className="mt-2 h-1.5" value={s.value / s.max * 100} aria-label={s.label} /></div>)}</div>
    </section>
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-muted p-1 sm:grid-cols-4">{[{ value: "class", label: "Intra-class", icon: Trophy }, { value: "school", label: "School-wide", icon: School }, { value: "defense", label: "Portfolio Defense", icon: FileCheck2 }, { value: "pathways", label: "Proposed pathways", icon: GraduationCap }].map((t) => <TabsTrigger key={t.value} value={t.value} className="min-h-11 whitespace-normal px-2 py-2 text-xs"><t.icon className="mr-1.5 size-4 shrink-0" />{t.label}</TabsTrigger>)}</TabsList>
      {["class", "school"].map((scope) => <TabsContent key={scope} value={scope} className="mt-6 space-y-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-tone-teal">{scope === "state" ? "Proposed state championship" : "Class challenge · sample"}</p><h2 className="mt-1 text-xl font-bold">{scope === "class" ? `${cohort?.name ?? "Class"} · ${cohort?.code ?? "Sample"}` : scope === "school" ? player.school : "Queensland qualifying field"}</h2><p className="mt-2 text-sm text-muted-foreground">{scope === "class" ? player.school : scope === "school" ? "All sample cohorts in the selected school" : "Cairns · Townsville · Brisbane · Regional QLD"}</p></div><span className="rounded-sm bg-tone-amber-soft px-2 py-1 text-xs font-bold text-tone-amber">{scope === "state" ? "Coming soon · sample qualifiers" : "Sample standings"}</span></div>
        {scope === "state" ? <div className="border-l-2 border-tone-violet bg-tone-violet-soft p-4 text-sm"><p className="font-semibold">Proposed bracket: top three eligible learners per school</p><p className="mt-2 text-muted-foreground">Sample qualifiers below are fictional. Your score gap to the third eligible school qualifier is {qualificationGap(player, schoolRows)}. All eligibility gates must also be met; score alone cannot qualify you.</p></div> : null}
        <Leaderboard rows={rows} playerId={player.id} finalists={new Set(finalists.map((s) => s.id))} />
        <EligibilityChecklist gates={gates.gates} />
      </TabsContent>)}
      <TabsContent value="defense" className="mt-6"><PortfolioDefense /></TabsContent>
      <TabsContent value="pathways" className="mt-6"><SponsorshipHub /></TabsContent>
    </Tabs>
    <p className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">Return history and benchmark are fictional teaching replays, not observed S&P/ASX 200 performance. Handles are pseudonyms, not a guarantee of anonymity. No real inter-school student data is shared; partner finals are not confirmed.</p>
  </div></TooltipProvider>;
}
/** Four medallion styles across the seven Tower floors (by XP threshold): floors 1–2, 3–4, 5–6, then the top floor. */
function medallionTier(xp: number) {
  return Math.floor(floorForXp(xp).id / 2);
}
function qualificationGap(player: Competitor, rows: Competitor[]) {
  const cutoff = rankCompetitors(rows.filter((s) => s.id !== player.id && s.eligible))[2];
  return cutoff ? `${pointsToPass(player, cutoff).toFixed(2)} points` : "not set (fewer than three eligible sample opponents)";
}
function Leaderboard({ rows, playerId, finalists }: { rows: Competitor[]; playerId: string; finalists: Set<string> }) {
  return <div className="surface-data overflow-x-auto rounded-2xl border shadow-card"><table className="w-full text-left text-sm"><thead className="bg-muted text-xs text-muted-foreground"><tr>{["Rank / learner", "School", "Tower floor", "Balanced score", "Status"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>)}</tr></thead><tbody>{rows.map((s, index) => {
    const score = scoreFor(s); const floor = floorForXp(s.xp);
    return <tr key={s.id} className={`border-t ${s.id === playerId ? "bg-tone-emerald-soft" : "bg-card"}`}><td className="px-4 py-4"><div className="flex items-center gap-3"><span className="w-6 shrink-0 font-bold text-muted-foreground">{index + 1}</span><span className="whitespace-nowrap font-semibold">{s.handle}{s.id === playerId ? <span className="ml-2 text-xs text-tone-emerald">You</span> : null}</span></div></td><td className="min-w-40 px-4 py-4 text-xs text-muted-foreground">{s.school}<span className="mt-1 block">{s.region} · fictional</span></td><td className="px-4 py-4"><div className="flex items-center gap-2"><TierMedallion size={32} tier={medallionTier(s.xp)} label={`${floor.name} medallion`} /><span className="whitespace-nowrap text-xs">{floor.name}</span></div></td><td className="px-4 py-4"><Tooltip><TooltipTrigger asChild><Button variant="ghost" className="h-auto px-0 text-lg font-bold text-tone-violet" aria-label={`Score breakdown for ${s.handle}`}>{score.total.toFixed(2)}<Info className="size-3" /></Button></TooltipTrigger><TooltipContent><p>50% Return: {score.components.riskReturn.toFixed(2)}/50</p><p>30% Diversification: {score.components.diversification.toFixed(2)}/30</p><p>20% Mastery: {score.components.mastery.toFixed(2)}/20</p></TooltipContent></Tooltip></td><td className="min-w-40 px-4 py-4"><div className="flex flex-wrap gap-1">{s.defenseSubmitted ? <span className="rounded-sm bg-tone-teal-soft px-2 py-1 text-xs font-semibold text-tone-teal">Defense submitted{s.id === playerId ? "" : " · sample"}</span> : null}{finalists.has(s.id) ? <span className="rounded-sm bg-tone-violet-soft px-2 py-1 text-xs font-semibold text-tone-violet">State finalist · sample</span> : <span className="text-xs text-muted-foreground">Building evidence</span>}</div></td></tr>;
  })}</tbody></table></div>;
}
function EligibilityChecklist({ gates }: { gates: { key: string; label: string; met: boolean }[] }) {
  return <section className="border-t pt-5"><h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="size-5 text-tone-teal" />Your proposed championship gates</h3><ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{gates.map((g) => <li key={g.key} className="flex items-center gap-2 py-2 text-xs">{g.met ? <Check className="size-4 shrink-0 text-tone-emerald" /> : <Circle className="size-4 shrink-0 text-muted-foreground" />}<span>{g.label}{g.key === "consent" ? " · coming soon" : g.met ? " · met" : " · not yet"}</span></li>)}</ul></section>;
}
function ScoreExplainer() {
  return <Dialog><DialogTrigger asChild><Button variant="outline" size="sm"><Info />Scoring model</Button></DialogTrigger><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogTitle>Balanced Mastery · proposed teaching model</DialogTitle><DialogDescription>50% Return / 30% Diversification / 20% Mastery. Not an official championship scoring standard.</DialogDescription><div className="space-y-4 text-sm leading-relaxed"><p><strong>Return:</strong> compare equal-length portfolio and benchmark paths. Excess return is smoothly normalised around 50/100, then reduced by annualised daily volatility and company concentration above 20%. No history earns zero return points.</p><p><strong>Diversification:</strong> reuse portfolio health: up to 40 ETF points, 30 spread points and 30 invested points. A company-cap breach earns zero diversification points in this proposed model.</p><p><strong>Mastery:</strong> best three-question checks across all ten modules; missing checks count as zero. The separate five-question assessments do not change this score.</p><p><strong>Ties:</strong> higher diversification wins; remaining ties use a stable sample identifier. Scores are ranked to two decimal places.</p><p className="flex items-start gap-2 border-t pt-3 text-muted-foreground"><ArrowUpRight className="size-4 shrink-0" />This comparison rewards learning and risk awareness, not stock tips. Simulated benchmark history is not the actual ASX 200.</p></div></DialogContent></Dialog>;
}