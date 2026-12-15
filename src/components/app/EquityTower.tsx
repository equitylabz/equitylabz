import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Check, Clock, Lock, MapPin, Sparkles, Star } from "lucide-react";
import f1 from "@/assets/tower-icons/floor-1.webp.asset.json";
import f2 from "@/assets/tower-icons/floor-2.webp.asset.json";
import f3 from "@/assets/tower-icons/floor-3.webp.asset.json";
import f4 from "@/assets/tower-icons/floor-4.webp.asset.json";
import f5 from "@/assets/tower-icons/floor-5.webp.asset.json";
import f6 from "@/assets/tower-icons/floor-6.webp.asset.json";
import f7 from "@/assets/tower-icons/floor-7.webp.asset.json";
import { FLOORS, RADAR_FLOOR, type FloorId, type TowerEvidence, type TowerStatus } from "@/lib/equity-tower";
import { gateOpensInClass, gateRows, nextStep, STARTER_COMPANIES, watchlistReasonOk, type TowerStep } from "@/lib/tower-steps";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const FLOOR_ICONS: Record<FloorId, string> = { 1: f1.url, 2: f2.url, 3: f3.url, 4: f4.url, 5: f5.url, 6: f6.url, 7: f7.url };

function unlockLine(id: FloorId) {
  const f = FLOORS[id - 1]!;
  return `Opens at ${f.minXp.toLocaleString("en-AU")} XP plus its tasks.${id === RADAR_FLOOR ? " Opens ASX Radar." : ""}`;
}

function FloorWindows({ state }: { state: "earned" | "current" | "locked" }) {
  const colour = state === "current"
    ? "border-primary bg-primary/80"
    : state === "earned"
      ? "border-gold/50 bg-gold-soft"
      : "border-home-violet/25 bg-home-violet-soft";
  return (
    <span className="grid grid-cols-2 gap-1" aria-hidden>
      {[0, 1, 2, 3].map((window) => <span key={window} className={`h-4 w-2.5 rounded-sm border sm:h-6 sm:w-4 ${colour}`} />)}
    </span>
  );
}

export function TowerGraphic({
  status,
  evidence,
  openFloor,
  onOpenFloor,
}: {
  status: TowerStatus;
  evidence: TowerEvidence | null;
  openFloor: FloorId | null;
  onOpenFloor: (floor: FloorId | null) => void;
}) {
  const current = status.floor.id;
  const sample = evidence?.source !== "account";
  return (
    <section aria-labelledby="tower-title" className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={FLOOR_ICONS[7]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="tower-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">The Equity Tower</h2>
            {sample ? <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">Sample preview</span> : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Climb one connected building. Choose a floor to see what is done and what is still needed.</p>
        </div>
      </div>

      <div className="relative mt-5 overflow-hidden rounded-2xl border bg-home-teal-soft/40 p-3 sm:p-5">
        <span aria-hidden className="absolute -right-8 -top-10 size-36 rounded-full bg-home-violet-soft/80" />
        <span aria-hidden className="absolute -bottom-12 -left-8 size-36 rounded-full bg-secondary/80" />
        <div className="relative mx-auto max-w-3xl">
          <div className="mx-4 flex min-h-9 items-center justify-center rounded-t-2xl border-2 border-b-0 border-home-violet/30 bg-card px-3 text-center text-xs font-extrabold uppercase tracking-wide text-home-violet sm:mx-8">
            Penthouse · Portfolio Manager
          </div>
          <ol className="overflow-hidden border-x-2 border-t-2 border-primary-deep/20 bg-card shadow-card">
            {[...FLOORS].reverse().map((f) => {
              const earned = f.id < current;
              const here = f.id === current;
              const locked = f.id > current;
              const rows = evidence ? gateRows(f.id, evidence) : [];
              const isOpen = openFloor === f.id;
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`floor-${f.id}-gates`}
                    onClick={() => onOpenFloor(isOpen ? null : f.id)}
                    className={`grid min-h-24 w-full grid-cols-[28px_64px_minmax(0,1fr)_36px] items-center gap-2 border-b-2 p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none sm:grid-cols-[44px_80px_minmax(0,1fr)_52px] sm:gap-3 sm:p-3 ${
                      here ? "bg-secondary/70 ring-2 ring-inset ring-primary" : locked ? "bg-home-violet-soft/45 hover:bg-home-violet-soft/70" : "bg-card hover:bg-secondary/35"
                    }`}
                  >
                    <FloorWindows state={here ? "current" : earned ? "earned" : "locked"} />
                    <span className={`relative rounded-2xl border-2 bg-card p-0.5 shadow-card ${locked ? "border-home-violet/45" : here ? "border-primary" : "border-transparent"}`}>
                      <img src={FLOOR_ICONS[f.id]} alt="" width={80} height={80} className="size-16 object-contain sm:size-20" />
                      {locked ? <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-home-violet text-home-on-navy shadow-card"><Lock className="size-3.5" aria-hidden /></span> : null}
                    </span>
                    <span className="min-w-0 py-1">
                      <span className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">Floor {f.id}{f.nickname ? ` · ${f.nickname}` : ""}</span>
                      <span className="block font-display text-base font-extrabold tracking-tight sm:text-xl">{f.name}</span>
                      {here ? <span className="mt-1 inline-flex rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">You are here</span> : null}
                      {earned ? <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-primary"><Check className="size-4" aria-hidden /> Reached</span> : null}
                      {locked ? <span className="mt-1 block text-xs font-semibold leading-snug text-home-violet">{unlockLine(f.id)}</span> : null}
                    </span>
                    <span className="relative -my-2 -mr-2 grid self-stretch place-items-center border-x border-home-navy/10 bg-home-navy/5 sm:-my-3 sm:-mr-3" aria-label={here ? `Lift at Floor ${f.id}` : undefined}>
                      <span aria-hidden className="absolute inset-y-0 w-1 bg-home-navy/10" />
                      {here ? <span className="relative grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-home-glow sm:size-10"><MapPin className="size-4 sm:size-5" aria-hidden /><span className="sr-only">Your lift is here</span></span> : null}
                    </span>
                  </button>
                  {isOpen ? (
                    <div id={`floor-${f.id}-gates`} className="border-b-2 bg-card p-4 sm:p-5">
                      <p className="text-sm font-bold">To enter {f.name}: {f.minXp.toLocaleString("en-AU")} XP{rows.length ? " plus these tasks" : ""}</p>
                      {rows.length ? <GateList rows={rows} /> : <p className="mt-2 text-sm text-muted-foreground">Everyone starts in the Lobby.</p>}
                      {sample ? <p className="mt-3 text-xs text-muted-foreground">Sample view — sign in and complete a task to tick it off.</p> : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <div className="flex min-h-12 items-center justify-center gap-3 border-x-4 border-b-4 border-primary-deep/20 bg-secondary/60 px-3">
            <span aria-hidden className="h-9 w-10 rounded-t-lg border-2 border-b-0 border-primary/40 bg-card" />
            <span className="text-xs font-extrabold uppercase tracking-wide text-primary">Lobby entrance · Junior Cadet</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const goClass = "inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary hover:underline";

function GateList({ rows }: { rows: ReturnType<typeof gateRows> }) {
  const { setActiveModule } = useDemo();
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((r) => {
        const inClass = gateOpensInClass(r.key);
        return (
          <li key={r.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted px-3 py-2">
            {r.done ? <Check className="size-5 text-primary" aria-hidden /> : <span aria-hidden className="size-5 rounded-full border-2 border-muted-foreground/40" />}
            <span className="min-w-0">
              <span className="block text-sm font-medium">{r.label}</span>
              <span className={`text-xs font-semibold ${r.done ? "text-primary" : "text-muted-foreground"}`}>{r.done ? "Done" : "Still needed"}</span>
            </span>
            {!r.done ? (
              inClass ? <span className="rounded-full bg-home-violet-soft px-2.5 py-1 text-xs font-bold text-home-violet">Opens in class</span> : r.step.to === "/equityed" ? (
                <Link to="/equityed" search={{ open: r.step.module ?? 1 }} onClick={() => setActiveModule(r.step.module ?? 1)} className={goClass}>
                  Go <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : (
                <Link to={r.step.to} className={goClass}>
                  Go <ArrowRight className="size-4" aria-hidden />
                </Link>
              )
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function NextFloorChecklist({ status, evidence }: { status: TowerStatus; evidence: TowerEvidence | null }) {
  if (!status.next) return null;
  const rows = evidence ? gateRows(status.next.id, evidence) : [];
  return (
    <section aria-labelledby="checklist" className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={FLOOR_ICONS[status.next.id]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <h2 id="checklist" className="font-display text-2xl font-extrabold tracking-tight">Getting to {status.next.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {status.xpToNext > 0 ? `${status.xpToNext.toLocaleString("en-AU")} more XP, plus these tasks.` : "You have enough XP — finish these tasks."}
          </p>
        </div>
      </div>
      {rows.length ? <GateList rows={rows} /> : <p className="mt-3 text-sm text-muted-foreground">Sign in to track your tasks.</p>}
    </section>
  );
}

export function NextStepCard({ status, evidence, onStage0, onPulse }: { status: TowerStatus; evidence: TowerEvidence | null; onStage0: () => void; onPulse: () => void }) {
  const navigate = useNavigate();
  const { setActiveModule } = useDemo();
  const step: TowerStep | null = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  if (!step) {
    return (
      <section className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-home-glow">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{status.next ? evidence ? "Your next tasks open in class" : "Sign in to see your next step" : "You reached the Penthouse"}</h2>
      </section>
    );
  }
  const go = () => {
    if (step.target === "pulse") return onPulse();
    if (step.target === "stage0" || step.to === "/dashboard") return onStage0();
    if (step.module) setActiveModule(step.module);
    void navigate(step.to === "/equityed" ? { to: "/equityed", search: { open: step.module ?? 1 } } : { to: step.to });
  };
  return (
    <section aria-labelledby="next-step" className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-home-glow sm:p-7">
      <p className="text-sm font-semibold uppercase tracking-wide">Your next step</p>
      <h2 id="next-step" className="mt-1 font-display text-3xl font-extrabold tracking-tight">{step.title}</h2>
      <p className="mt-2 flex flex-wrap gap-4 text-base">
        <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden /> About {step.minutes} min</span>
        {step.xp ? <span className="inline-flex items-center gap-1"><Star className="size-4" aria-hidden /> Up to {step.xp} XP</span> : null}
      </p>
      <Button onClick={go} className="mt-5 min-h-12 bg-card px-6 text-base font-bold text-primary hover:bg-card/90">
        Start <ArrowRight className="size-5" aria-hidden />
      </Button>
    </section>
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
    <section id="starter-picker" aria-labelledby="starter" className="scroll-mt-6 rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={WATCHLIST_ICONS["watchlist"]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <h2 id="starter" className="font-display text-2xl font-extrabold tracking-tight">Pick a company you know</h2>
          <p className="mt-1 text-sm text-muted-foreground">You have $10,000 practice money. You don't have to spend it today.</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
    </section>
  );
}
