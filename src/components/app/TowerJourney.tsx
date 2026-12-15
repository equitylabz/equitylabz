import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight, Award, BookOpen, Check, Eye, Lock, ShieldCheck, Star } from "lucide-react";
import { FLOORS, towerBadges, type FloorId, type TowerEvidence, type TowerStatus } from "@/lib/equity-tower";
import { nextStep } from "@/lib/tower-steps";
import { entryProofLabel, floorWorkLabel, FLOOR_GUIDE } from "@/lib/tower-journey";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { useDemo } from "./DemoProvider";
import { FLOOR_ICONS, JourneyCard, type TowerTargetHandler } from "./EquityTower";
import { Button } from "@/components/ui/button";

export function WelcomeCard({ name, status, evidence }: { name: string; status: TowerStatus; evidence: TowerEvidence | null }) {
  const floor = status.floor;
  const guide = FLOOR_GUIDE[floor.id];
  const step = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  const action = step?.title ?? guide.first;
  const minutes = step?.minutes ?? guide.minutes;
  return (
    <JourneyCard step={1} icon={FLOOR_ICONS[floor.id]} title={`Floor ${floor.id} · ${guide.welcome}`} instruction={`${name}, this is where you are and what to do first.`} collapseOnMobile mobileSummary="Show my floor directions">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-secondary p-4"><p className="text-xs font-bold uppercase tracking-wide text-primary">To reach this floor you proved…</p><p className="mt-1 text-sm">{guide.proved}</p><p className="mt-2 text-sm"><strong>On this floor you now learn/do…</strong> {guide.learn}</p></div>
        <div className="rounded-xl bg-muted/55 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Do this first</p><p className="mt-1 text-sm">{action}</p></div>
        <div className="rounded-xl bg-gold-soft p-4"><p className="text-xs font-bold uppercase tracking-wide text-gold-foreground">Time needed</p><p className="mt-1 text-sm">About {minutes} minutes to begin. Come back whenever you are ready.</p></div>
      </div>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"><Award className="size-4" aria-hidden /> Floor {floor.id} badge · {floor.name}</p>
    </JourneyCard>
  );
}

export function AccessCard({ name, status, evidence }: { name: string; status: TowerStatus; evidence: TowerEvidence | null }) {
  const next = status.next;
  const guide = FLOOR_GUIDE[status.floor.id];
  const step = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  const action = step?.title ?? guide.first;
  const visible = [
    { title: "Watchlist", body: `${name} can investigate companies and save reasons.`, to: "/watchlist" as const },
    { title: "Equity Literacy", body: "Your next module and mastery check are ready.", to: "/equityed" as const },
    { title: "Practice Portfolio", body: "$10,000 practice money; spending is optional.", to: "/portfolio" as const },
  ];
  return (
    <JourneyCard step={2} icon={WATCHLIST_ICONS["discover"]!} title={`${name} can see`} instruction={`Your entry evidence is complete. On this floor, do this next: ${action}.`} collapseOnMobile mobileSummary="Show what I can use and what is locked">
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-secondary p-4" aria-labelledby="can-see">
          <h3 id="can-see" className="flex items-center gap-2 font-display text-lg font-extrabold text-primary"><Eye className="size-5" aria-hidden /> You can see</h3>
          <ul className="mt-3 space-y-2">
            {visible.map((item) => <li key={item.title}><Link to={item.to} className="flex min-h-14 items-center gap-3 rounded-xl bg-card p-3 hover:bg-muted/50"><Check className="size-5 shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.title}</span><span className="block text-xs text-muted-foreground">{item.body}</span></span><ArrowRight className="size-4 text-primary" aria-hidden /></Link></li>)}
            {status.radarUnlocked ? <li><Link to="/radar" className="flex min-h-14 items-center gap-3 rounded-xl bg-card p-3"><Check className="size-5 shrink-0 text-primary" aria-hidden /><span><span className="block text-sm font-bold">ASX Radar</span><span className="block text-xs text-muted-foreground">Open now — inspect price and volume evidence.</span></span></Link></li> : null}
            {status.competitionUnlocked ? <li><Link to="/competition" className="flex min-h-14 items-center gap-3 rounded-xl bg-card p-3"><Check className="size-5 shrink-0 text-primary" aria-hidden /><span><span className="block text-sm font-bold">Class competition</span><span className="block text-xs text-muted-foreground">Your teacher has turned this on.</span></span></Link></li> : null}
          </ul>
        </section>
        <section className="rounded-2xl bg-home-violet-soft p-4" aria-labelledby="still-locked">
          <h3 id="still-locked" className="flex items-center gap-2 font-display text-lg font-extrabold text-home-violet"><Lock className="size-5" aria-hidden /> Still locked — and why</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {!status.radarUnlocked ? <li className="flex min-h-14 gap-3 rounded-xl bg-card p-3"><Lock className="mt-0.5 size-5 shrink-0 text-home-violet" aria-hidden /><span><strong>ASX Radar</strong><span className="mt-0.5 block text-xs text-muted-foreground">Opens at Analyst (Floor 4) after 650 XP and every Analyst entry gate.</span></span></li> : null}
            {!status.competitionUnlocked ? <li className="flex min-h-14 gap-3 rounded-xl bg-card p-3"><Lock className="mt-0.5 size-5 shrink-0 text-home-violet" aria-hidden /><span><strong>Class competition</strong><span className="mt-0.5 block text-xs text-muted-foreground">Your teacher decides whether your class uses it.</span></span></li> : null}
            {next ? <li className="flex min-h-14 gap-3 rounded-xl bg-card p-3"><Lock className="mt-0.5 size-5 shrink-0 text-home-violet" aria-hidden /><span><strong>Floor {next.id} · {next.name}</strong><span className="mt-0.5 block text-xs text-muted-foreground">Your forward work on {status.floor.name} points here: {guide.learn} Needs {next.minXp.toLocaleString("en-AU")} XP plus every entry gate.</span></span></li> : <li className="rounded-xl bg-card p-3 text-sm"><strong>You reached the top floor.</strong> Keep reviewing your evidence and portfolio habits.</li>}
          </ul>
        </section>
      </div>
    </JourneyCard>
  );
}

export function XpBadgesCard({ status, evidence }: { status: TowerStatus; evidence: TowerEvidence | null }) {
  const badges = evidence ? towerBadges(evidence) : [];
  const earned = badges.filter((b) => b.earned);
  const nextBadge = badges.find((b) => !b.earned);
  const pct = status.next ? Math.min(100, Math.max(0, ((status.xp - status.floor.minXp) / Math.max(1, status.next.minXp - status.floor.minXp)) * 100)) : 100;
  return (
    <JourneyCard step={7} icon={FLOOR_ICONS[status.floor.id]} title="XP and badges" instruction="See what you earned, what comes next, and what actually moves you up a floor.">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl bg-muted/45 p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><Star className="size-5 text-gold-foreground" aria-hidden /> {status.xp.toLocaleString("en-AU")} XP</p>
          <p className="mt-1 text-sm text-muted-foreground">{status.next ? `${status.xpToNext.toLocaleString("en-AU")} XP to ${status.next.name} · ${status.next.minXp.toLocaleString("en-AU")} XP needed` : "You reached the top floor"}</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={status.next ? `XP toward ${status.next.name}` : "Top floor"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
          <p className="mt-4 rounded-xl bg-card p-3 text-sm font-semibold">XP plus evidence promotes you. Portfolio performance earns badges, not promotion.</p>
        </div>
        <div className="rounded-2xl bg-gold-soft p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-gold-foreground"><Award className="size-5" aria-hidden /> Badges earned · {earned.length}</p>
          {earned.length ? <ul className="mt-3 flex flex-wrap gap-2">{earned.map((b) => <li key={b.key} className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-2 text-xs font-bold"><Check className="size-4 text-primary" aria-hidden />{b.name}</li>)}</ul> : <p className="mt-2 text-sm">No badges earned yet. Your first task is ready below the journey.</p>}
          {nextBadge ? <p className="mt-3 rounded-xl bg-card p-3 text-sm"><span className="font-bold">Next badge available:</span> {nextBadge.name}</p> : <p className="mt-3 text-sm font-bold">Every Tower badge earned.</p>}
        </div>
      </div>
    </JourneyCard>
  );
}

export function FloorGuideCard({ status, onInspect }: { status: TowerStatus; onInspect: (floor: FloorId) => void }) {
  return (
    <JourneyCard step={8} icon={FLOOR_ICONS[7]} title="The seven floors" instruction="Each floor separates the entry proof you completed from the forward work you do next.">
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {FLOORS.map((floor) => {
          const guide = FLOOR_GUIDE[floor.id];
          const state = floor.id < status.floor.id ? "Reached" : floor.id === status.floor.id ? "You are here" : "Locked";
          return <li key={floor.id}><button type="button" onClick={() => onInspect(floor.id)} className={`flex min-h-full w-full flex-col rounded-2xl border-2 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${state === "You are here" ? "border-home-amber bg-gold-soft" : state === "Reached" ? "border-primary/30 bg-secondary" : "border-home-violet/20 bg-home-violet-soft"}`}>
            <span className="flex items-start gap-3"><img src={FLOOR_ICONS[floor.id]} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl bg-card object-contain p-1" /><span className="min-w-0"><span className="block font-mono text-xs font-bold uppercase tracking-wide">Floor {floor.id} · {floor.minXp.toLocaleString("en-AU")} XP</span><span className="block font-display text-lg font-extrabold tracking-tight">{floor.name}</span><span className="mt-1 inline-flex rounded-full bg-card px-2.5 py-1 text-xs font-bold">{state === "Locked" ? <Lock className="mr-1 size-3.5 text-home-violet" aria-hidden /> : <Check className="mr-1 size-3.5 text-primary" aria-hidden />}{state}</span></span></span>
            <span className="mt-3 text-sm font-semibold">{guide.description}</span><span className="mt-1 text-xs leading-relaxed text-muted-foreground"><strong>{entryProofLabel(floor.id, status.floor.id)}</strong> {guide.proved}</span><span className="mt-1 text-xs leading-relaxed text-muted-foreground"><strong>{floorWorkLabel(floor.id, status.floor.id)}</strong> {guide.learn}</span><span className="mt-3 block rounded-xl bg-card p-3 text-xs"><strong>{floor.id === 7 ? "Continue:" : "Next floor:"}</strong> {guide.next}</span><span className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary">Inspect floor <ArrowRight className="size-4" aria-hidden /></span>
          </button></li>;
        })}
      </ol>
    </JourneyCard>
  );
}

/** Step 6 fallback when the next task happens in Equity Literacy or Portfolio. */
export function DoItNowCard({ status, evidence, onTarget, children }: { status: TowerStatus; evidence: TowerEvidence | null; onTarget: TowerTargetHandler; children?: ReactNode }) {
  const navigate = useNavigate();
  const { setActiveModule } = useDemo();
  const step = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  const go = () => {
    if (!step) return;
    if (step.target) return onTarget(step.target);
    if (step.module) setActiveModule(step.module);
    void navigate(step.to === "/equityed" ? { to: "/equityed", search: { open: step.module ?? 1 } } : { to: step.to });
  };
  return (
    <JourneyCard step={6} icon={WATCHLIST_ICONS["discover"]!} title="Do it now" instruction="Complete the real task; your saved evidence and checklist update when it is accepted.">
      {step ? <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary p-4"><div><h3 className="font-display text-xl font-extrabold tracking-tight">{step.title}</h3><p className="mt-1 text-sm text-muted-foreground">About {step.minutes} minutes{step.xp ? ` · up to ${step.xp} XP` : " · evidence task"}.</p></div><Button onClick={go} className="min-h-12">Start this task <ArrowRight className="size-5" aria-hidden /></Button></div> : <p className="rounded-xl bg-secondary p-4 text-sm">Your current tasks are complete. Keep learning or review your Portfolio when you are ready.</p>}
      <p className="mt-3 text-xs text-muted-foreground">You have $10,000 practice money. You don't have to spend it today.</p>
      {children}
    </JourneyCard>
  );
}

export function GuestActionCard() {
  return (
    <JourneyCard step={6} icon={WATCHLIST_ICONS["watchlist"]!} title="Do it now · Mia's sample action" instruction="This shows the task without saving progress or changing an account.">
      <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-secondary p-4"><p className="font-mono text-lg font-extrabold">WOW · Woolworths</p><p className="mt-2 text-sm"><strong>Mia's reason:</strong> “I shop there and want to understand how the supermarket makes money.”</p><p className="mt-2 text-xs text-muted-foreground">Sample only · First Watch badge preview · no XP or Watchlist change</p></div>
      <Button asChild className="mt-4 min-h-12"><Link to="/auth">Sign in to do your own task <ArrowRight className="size-4" aria-hidden /></Link></Button>
    </JourneyCard>
  );
}

export function GuestMarketCard() {
  return (
    <JourneyCard step={9} icon={WATCHLIST_ICONS["rules"]!} title="Today's market + Sandbox" instruction="Read the market after your learning task, and keep the simulation rules close.">
      <div className="grid gap-4 md:grid-cols-2"><div className="rounded-xl bg-home-navy-2 p-4 text-home-on-navy"><BookOpen className="size-6 text-home-amber" aria-hidden /><h3 className="mt-2 font-display text-lg font-extrabold">Market Pulse · sample close</h3><p className="mt-1 text-sm text-home-on-navy-muted">Mia reads one calm end-of-day briefing. Sample data is always labelled.</p></div><div className="rounded-xl bg-muted/45 p-4"><ShieldCheck className="size-6 text-primary" aria-hidden /><h3 className="mt-2 font-display text-lg font-extrabold">Sandbox rules</h3><ul className="mt-2 space-y-2 text-xs">{HOME_SANDBOX_RULES.slice(0, 3).map((r) => <li key={r.title}><strong>{r.title}:</strong> {r.body}</li>)}</ul></div></div>
      <p className="mt-4 text-xs text-muted-foreground">Practice money only · General information only, not financial advice.</p>
    </JourneyCard>
  );
}
