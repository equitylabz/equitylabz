import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Award, Check, Clock, Lock, Sparkles, Star } from "lucide-react";
import f1 from "@/assets/tower-icons/floor-1.webp.asset.json";
import f2 from "@/assets/tower-icons/floor-2.webp.asset.json";
import f3 from "@/assets/tower-icons/floor-3.webp.asset.json";
import f4 from "@/assets/tower-icons/floor-4.webp.asset.json";
import f5 from "@/assets/tower-icons/floor-5.webp.asset.json";
import f6 from "@/assets/tower-icons/floor-6.webp.asset.json";
import f7 from "@/assets/tower-icons/floor-7.webp.asset.json";
import towerArt from "@/assets/tower-icons/tower-7f-b.webp.asset.json";
import { FLOORS, towerBadges, type FloorId, type TowerEvidence, type TowerStatus } from "@/lib/equity-tower";
import { gateRows, nextStep, STARTER_COMPANIES, watchlistReasonOk, type TowerStep, type TowerTarget } from "@/lib/tower-steps";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { floorSentence, FLOOR_GUIDE } from "@/lib/tower-journey";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const FLOOR_ICONS: Record<FloorId, string> = { 1: f1.url, 2: f2.url, 3: f3.url, 4: f4.url, 5: f5.url, 6: f6.url, 7: f7.url };
export type TowerTargetHandler = (target: TowerTarget) => void;

/** Shared shell for the three Get Started parts: where you are, your next step, what is next. */
export function JourneyCard({ step, label, icon, title, instruction, children, id, emerald = false }: { step: 1 | 2 | 3; label: string; icon: string; title: string; instruction?: string; children: ReactNode; id?: string; emerald?: boolean }) {
  return (
    <section id={id} data-part={step} aria-labelledby={`part-${step}-title`} className={`scroll-mt-6 rounded-2xl border p-5 shadow-card sm:p-6 ${emerald ? "border-primary bg-primary text-primary-foreground shadow-home-glow" : "bg-card"}`}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <span className="relative shrink-0">
          <img src={icon} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
          <span aria-hidden className={`absolute -bottom-2 -left-2 grid size-8 place-items-center rounded-full border-2 border-card font-mono text-sm font-extrabold ${emerald ? "bg-card text-primary" : "bg-primary text-primary-foreground"}`}>{step}</span>
        </span>
        <div className="min-w-0">
          <p className={`text-xs font-bold uppercase tracking-[0.14em] ${emerald ? "text-primary-foreground/80" : "text-primary"}`}>{label}</p>
          <h2 id={`part-${step}-title`} className="mt-0.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
          {instruction ? <p className={`mt-1 text-sm ${emerald ? "text-primary-foreground/85" : "text-muted-foreground"}`}>{instruction}</p> : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * Vertical centre of each floor's window band in the tower illustration, measured from the
 * artwork itself (0% = top of the image, 100% = bottom). Floors are evenly spaced at ~11.6%.
 */
export const FLOOR_BAND_PCT: Record<FloorId, number> = {
  1: 91.76,
  2: 80.93,
  3: 69.51,
  4: 57.42,
  5: 45.59,
  6: 33.82,
  7: 21.79,
};

type FloorState = "earned" | "current" | "locked";

const PILL: Record<FloorState, string> = {
  earned: "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
  current: "border-home-amber bg-home-amber text-home-navy shadow-home-glow",
  locked: "border-transparent bg-tower-locked text-tower-locked-foreground hover:bg-tower-locked/85",
};

const BADGE: Record<FloorState, string> = {
  earned: "bg-primary text-primary-foreground",
  current: "bg-home-amber text-home-navy",
  locked: "bg-home-violet text-primary-foreground",
};

const STATE_LABEL: Record<FloorState, string> = {
  earned: "Reached",
  current: "You are here",
  locked: "Locked",
};

function FloorPill({
  floor,
  state,
  isOpen,
  onToggle,
}: {
  floor: (typeof FLOORS)[number];
  state: FloorState;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls="floor-detail"
      onClick={onToggle}
      className={`flex min-h-14 w-full items-center gap-3 rounded-full border-2 px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none sm:px-4 ${PILL[state]} ${
        isOpen ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""
      }`}
    >
      <span className="relative shrink-0">
        <img src={FLOOR_ICONS[floor.id]} alt="" width={48} height={48} className="size-11 rounded-full bg-card object-contain p-0.5 sm:size-12" />
        <span className={`absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full ring-2 ring-card ${BADGE[state]}`}>
          {state === "earned" ? <Check className="size-3.5" aria-hidden /> : state === "current" ? <span aria-hidden className="size-2 rounded-full bg-home-navy" /> : <Lock className="size-3" aria-hidden />}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-xs font-bold uppercase tracking-[0.12em] opacity-80">
          F{floor.id}
          {floor.nickname ? ` · ${floor.nickname}` : ""}
        </span>
        <span className="block truncate font-display text-base font-extrabold tracking-tight sm:text-lg">{floor.name}</span>
      </span>
      <span className="shrink-0 text-right text-xs font-bold uppercase tracking-wide opacity-90">
        {state === "locked" ? `${floor.minXp.toLocaleString("en-AU")} XP` : STATE_LABEL[state]}
      </span>
    </button>
  );
}

/** Part 1 — where you are: floor, one "You proved… Now you…" sentence, XP bar and the Tower with the lift on your floor. */
export function TowerGraphic({
  name,
  status,
  evidence,
  openFloor,
  onOpenFloor,
}: {
  name: string;
  status: TowerStatus;
  evidence: TowerEvidence | null;
  openFloor: FloorId | null;
  onOpenFloor: (floor: FloorId | null) => void;
}) {
  const [towerOpen, setTowerOpen] = useState(false);
  const towerVisible = towerOpen || openFloor !== null;
  const current = status.floor.id;
  const sample = evidence?.source !== "account";
  const shown = openFloor ?? current;
  const shownFloor = FLOORS[shown - 1]!;
  const guide = FLOOR_GUIDE[shown];
  const words = floorSentence(shown, current);
  const kept = shown === current && current > 1 && evidence?.startingFloor?.floor === current;
  const pct = status.next ? Math.min(100, Math.max(0, Math.round((status.xp / Math.max(1, status.next.minXp)) * 100))) : 100;
  const badges = evidence ? towerBadges(evidence).filter((b) => b.earned) : [];
  return (
    <JourneyCard step={1} label="Where you are" icon={FLOOR_ICONS[current]} title={`${status.floor.name} · Floor ${current} of 7`} instruction={sample ? "Mia's sample Tower · nothing is saved" : `${name}, this is your floor in the Equity Tower.`}>
      <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={status.next ? `XP toward ${status.next.name}` : "Top floor"}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-sm font-semibold tabular-nums">★ {status.xp.toLocaleString("en-AU")} XP<span className="font-normal text-muted-foreground"> · {status.next ? `${status.next.minXp.toLocaleString("en-AU")} XP needed for ${status.next.name}` : "Top floor reached"}</span></p>

      <div id="floor-detail" aria-live="polite" className="mt-4 rounded-2xl bg-secondary p-4">
        {shown !== current ? (
          <p className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-lg font-extrabold tracking-tight">Floor {shown} · {shownFloor.name}<span className="ml-2 text-sm font-semibold text-muted-foreground">{shown < current ? "Reached" : `Locked · ${shownFloor.minXp.toLocaleString("en-AU")} XP`}</span></span>
            <button type="button" onClick={() => onOpenFloor(null)} className="min-h-11 rounded-lg px-2 text-sm font-semibold text-primary hover:underline">Back to my floor</button>
          </p>
        ) : null}
        <p className="text-base">{kept ? "You kept this floor from before the Tower opened." : <><strong>{words.proved}</strong> {guide.proved}</>}</p>
        <p className="mt-1 text-base"><strong>{words.now}</strong> {guide.now}</p>
      </div>

      {badges.length ? (
        <ul aria-label="Badges earned" className="mt-3 flex flex-wrap gap-2">
          {badges.map((b) => <li key={b.key} className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-3 py-1.5 text-xs font-bold"><Award className="size-4 text-gold-foreground" aria-hidden />{b.name}</li>)}
        </ul>
      ) : null}

      <button type="button" aria-expanded={towerVisible} aria-controls="tower-building" onClick={() => setTowerOpen((open) => !open)} className="mt-4 min-h-11 w-full rounded-xl bg-muted/60 px-4 py-3 text-left text-sm font-bold text-primary lg:hidden">{towerVisible ? "Hide the Tower" : "See the whole Tower"}</button>
      <div id="tower-building" className={`${towerVisible ? "" : "hidden"} lg:block`}>
        <p className="mt-3 text-sm text-muted-foreground">Tap a floor to see what it asks for.</p>
      <div className="relative mt-6 grid gap-6 lg:block">
        <div className="relative mx-auto w-full max-w-[230px] sm:max-w-[280px] lg:mx-0 lg:max-w-[290px]">
          <img
            src={towerArt.url}
            alt="The Equity Tower, a seven-storey building with an external lift shaft"
            width={560}
            height={1204}
            className="w-full object-contain"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute left-[36%] h-[8%] w-[54%] -translate-y-1/2 rounded-lg bg-home-amber/35 mix-blend-screen ring-2 ring-home-amber/80 shadow-home-glow transition-[top] duration-700 motion-reduce:transition-none"
            style={{ top: `${FLOOR_BAND_PCT[current]}%` }}
          />
          <span
            aria-hidden
            data-testid="lift-car"
            className="pointer-events-none absolute left-[7.5%] h-[7%] w-[13%] -translate-y-1/2 rounded-md border-2 border-home-navy bg-home-amber shadow-home-glow transition-[top] duration-700 motion-reduce:transition-none"
            style={{ top: `${FLOOR_BAND_PCT[current]}%` }}
          >
            <span className="absolute inset-x-[30%] top-[18%] bottom-[18%] rounded-sm bg-home-navy/70" />
          </span>
          <span
            aria-hidden
            className="absolute -right-4 grid size-8 -translate-y-1/2 place-items-center rounded-full border-2 border-card bg-primary font-mono text-sm font-extrabold text-primary-foreground shadow-home-glow transition-[top] duration-500 motion-reduce:transition-none sm:-right-5 sm:size-9 sm:text-base"
            style={{ top: `${FLOOR_BAND_PCT[current]}%` }}
          >
            {current}
          </span>
        </div>

        <ol className="grid gap-2.5 lg:absolute lg:inset-y-0 lg:left-[322px] lg:right-0 lg:block">
          {[...FLOORS].reverse().map((f) => {
            const state: FloorState = f.id < current ? "earned" : f.id === current ? "current" : "locked";
            return (
              <li key={f.id} className="flex items-center lg:absolute lg:inset-x-0 lg:top-(--band) lg:-translate-y-1/2" style={{ "--band": `${FLOOR_BAND_PCT[f.id]}%` } as CSSProperties}>
                <FloorPill floor={f} state={state} isOpen={openFloor === f.id} onToggle={() => onOpenFloor(openFloor === f.id ? null : f.id)} />
              </li>
            );
          })}
        </ol>
      </div>
      </div>
    </JourneyCard>
  );
}

function TaskRow({ done, label, progress }: { done: boolean; label: string; progress: string }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl bg-muted/45 px-4 py-3">
      {done ? <Check className="size-5 text-primary" aria-hidden /> : <Clock className="size-5 text-gold-foreground" aria-hidden />}
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        <span className={`block text-xs font-semibold ${done ? "text-primary" : "text-gold-foreground"}`}>{done ? "Done" : "Still needed"} · {progress}</span>
      </span>
    </li>
  );
}

/** Part 3 — what is next: the XP and the tasks that earn the next floor, Done or Still needed. No buttons. */
export function NextFloorChecklist({ status, evidence }: { status: TowerStatus; evidence: TowerEvidence | null }) {
  const next = status.next;
  if (!next)
    return (
      <JourneyCard step={3} label="What is next" icon={FLOOR_ICONS[7]} title="You reached the Penthouse">
        <p className="text-sm">There is no higher floor. Keep reading the Pulse and reviewing your portfolio each week.</p>
      </JourneyCard>
    );
  const rows = evidence ? gateRows(next.id, evidence) : [];
  const xpDone = evidence?.source === "account" && status.xp >= next.minXp;
  return (
    <JourneyCard step={3} label="What is next" icon={FLOOR_ICONS[next.id]} title={`To reach ${next.name} · Floor ${next.id}`} instruction="The lift rises when you have the XP and every task is done.">
      <ul className="space-y-2">
        <TaskRow done={xpDone} label={`Earn ${next.minXp.toLocaleString("en-AU")} XP`} progress={`${status.xp.toLocaleString("en-AU")} of ${next.minXp.toLocaleString("en-AU")} XP`} />
        {rows.map((r) => <TaskRow key={r.key} done={r.done} label={r.label} progress={r.progress} />)}
      </ul>
      {evidence?.source !== "account" ? <p className="mt-3 text-xs text-muted-foreground">Mia's sample view — sample data never ticks a box. Sign in to save your own progress.</p> : null}
    </JourneyCard>
  );
}

/** Part 2 — one next step: a single continue card with one button. */
export function NextStepCard({ status, evidence, onTarget, guest = false }: { status: TowerStatus; evidence: TowerEvidence | null; onTarget: TowerTargetHandler; guest?: boolean }) {
  const navigate = useNavigate();
  const { setActiveModule } = useDemo();
  const step: TowerStep | null = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  const go = () => {
    if (!step) return void navigate({ to: "/portfolio" });
    if (step.target) return onTarget(step.target);
    if (step.module) setActiveModule(step.module);
    void navigate(step.to === "/equityed" ? { to: "/equityed", search: { open: step.module ?? 1 } } : { to: step.to });
  };
  const badge = step?.target === "stage0" ? "First Watch" : step?.target === "explain" ? "Explained a Move" : step?.to === "/portfolio" && step.title.includes("first") ? "First Trade" : null;
  const buttonClass = "mt-5 min-h-12 bg-card px-6 text-base font-bold text-primary hover:bg-card/90";
  return (
    <JourneyCard id="next-step" step={2} label="Your next step" icon={FLOOR_ICONS[status.floor.id]} title={step?.title ?? "Today in your portfolio"} emerald>
      {step ? (
        <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden /> About {step.minutes} min</span>
          {step.xp ? <span className="inline-flex items-center gap-1"><Star className="size-4" aria-hidden /> Up to {step.xp} XP</span> : null}
          {badge ? <span className="inline-flex items-center gap-1"><Award className="size-4" aria-hidden /> May earn {badge} badge</span> : null}
        </p>
      ) : <p className="text-sm">See how your companies closed, then read today's Pulse.</p>}
      {guest ? (
        <Button asChild className={buttonClass}><Link to="/auth">Sign in to start <ArrowRight className="size-5" aria-hidden /></Link></Button>
      ) : (
        <Button onClick={go} className={buttonClass}>{step ? "Start" : "Open Portfolio"} <ArrowRight className="size-5" aria-hidden /></Button>
      )}
    </JourneyCard>
  );
}

export function StarterPicker({ onDone }: { onDone: () => void }) {
  const { state, setState } = useDemo();
  const qc = useQueryClient();
  const [picked, setPicked] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  async function save() {
    if (!picked || !watchlistReasonOk(reason)) return;
    setSaving(true);
    setError("");
    if (!state.watchlist.includes(picked)) setState((s) => ({ ...s, watchlist: [...s.watchlist, picked] }));
    // The server checks the company is on the saved Watchlist; allow the workspace sync a moment.
    let msg = "";
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => setTimeout(r, i ? 800 : 400));
      const { error: e } = await supabase.rpc("save_watchlist_reason", { _ticker: picked, _reason: reason });
      if (!e) { msg = ""; break; }
      msg = e.message;
      if (!/Watchlist first/.test(e.message)) break;
    }
    setSaving(false);
    if (msg) return setError(msg);
    setSaved((s) => [...s, picked]);
    setPicked(null);
    setReason("");
    await qc.invalidateQueries({ queryKey: ["account"] });
    await qc.invalidateQueries({ queryKey: ["tower"] });
  }

  return (
    <JourneyCard id="starter-picker" step={2} label="Your next step" icon={WATCHLIST_ICONS["watchlist"]!} title="Pick a company you know" instruction="Tap a company, say why in a few words, and add it. Do this three times.">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STARTER_COMPANIES.map((c) => {
          const item = WATCHLIST_ITEMS.find((w) => w.code === c.code);
          const done = saved.includes(c.code);
          return (
            <li key={c.code}>
              <button
                type="button"
                aria-pressed={picked === c.code}
                disabled={done}
                onClick={() => setPicked(c.code)}
                className={`grid min-h-24 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${picked === c.code ? "border-primary bg-secondary" : "border-border bg-card"} ${done ? "opacity-70" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block font-mono text-xl font-extrabold">{c.code} {done ? <Check className="inline size-4 text-primary" aria-label="added" /> : null}</span>
                  <span className="block text-base font-extrabold tracking-tight">{item?.name}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{c.line}</span>
                </span>
                <span className="text-center">
                  <img src={WATCHLIST_ICONS[item?.sector ?? ""] ?? WATCHLIST_ICONS["watchlist"]} alt="" width={48} height={48} className="size-10 object-contain sm:size-12" />
                  <span className="mt-1 block max-w-20 text-xs leading-tight text-muted-foreground">{item?.sector}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {picked ? (
        <div className="mt-4 space-y-2">
          <label htmlFor="starter-reason" className="font-semibold">Why do you want to watch {picked}?</label>
          <Textarea id="starter-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. I shop there" />
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <Button onClick={save} disabled={saving || !watchlistReasonOk(reason)} className="min-h-12 bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? "Saving…" : `Add ${picked} to my Watchlist`}
          </Button>
          <p className="text-xs text-muted-foreground">A few words are enough (8+ characters). “I shop there” works. Earns 10 XP.</p>
        </div>
      ) : null}
      {saved.length ? (
        <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-semibold">
          <Sparkles className="size-4 text-gold-foreground" aria-hidden /> First Watch badge earned · {saved.length} of 3 added
          {saved.length >= 3 ? <button type="button" onClick={onDone} className="ml-2 min-h-11 underline">Done for now</button> : null}
        </p>
      ) : null}
    </JourneyCard>
  );
}
