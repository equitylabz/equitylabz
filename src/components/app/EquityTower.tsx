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
import { gateRows, nextStep, STARTER_COMPANIES, type TowerStep } from "@/lib/tower-steps";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const FLOOR_ICONS: Record<FloorId, string> = { 1: f1.url, 2: f2.url, 3: f3.url, 4: f4.url, 5: f5.url, 6: f6.url, 7: f7.url };

function unlockLine(id: FloorId) {
  const f = FLOORS[id - 1]!;
  const extra = id === RADAR_FLOOR ? " Unlocks ASX Radar." : "";
  return `Unlocks at ${f.minXp.toLocaleString("en-AU")} XP plus its tasks.${extra}`;
}

export function TowerGraphic({ status, evidence }: { status: TowerStatus; evidence: TowerEvidence | null }) {
  const [open, setOpen] = useState<FloorId | null>(null);
  const current = status.floor.id;
  return (
    <section aria-labelledby="tower-title" className="rounded-[2rem] border bg-card p-5 shadow-card sm:p-8">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={FLOOR_ICONS[7]} alt="" width={72} height={72} className="size-16 sm:size-20" />
        <div className="min-w-0">
          <h2 id="tower-title" className="text-2xl font-bold sm:text-3xl">The Equity Tower</h2>
          <p className="text-muted-foreground">Climb floor by floor. Each floor needs XP and a few real tasks.</p>
        </div>
      </div>
      <ol className="relative mx-auto mt-6 max-w-2xl space-y-2 rounded-3xl border-4 border-home-navy/15 bg-home-teal-soft/40 p-3 sm:p-4">
        <span aria-hidden className="absolute inset-y-4 left-4 w-1.5 rounded-full bg-home-navy/10 sm:left-5" />
        {[...FLOORS].reverse().map((f) => {
          const earned = f.id < current;
          const here = f.id === current;
          const locked = f.id > current;
          const rows = evidence ? gateRows(f.id, evidence) : [];
          const isOpen = open === f.id;
          return (
            <li key={f.id} className="relative pl-6 sm:pl-8">
              {here ? (
                <span aria-hidden className="absolute left-0 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg bg-home-teal text-home-on-navy shadow-home-glow sm:-left-0.5">
                  <MapPin className="size-4" />
                </span>
              ) : null}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className={`grid min-h-16 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none ${
                  here
                    ? "border-home-teal bg-card shadow-home-glow"
                    : earned
                      ? "border-home-teal/30 bg-card"
                      : "border-home-violet/25 bg-home-violet-soft"
                }`}
              >
                <img src={FLOOR_ICONS[f.id]} alt="" width={64} height={64} className={`size-12 sm:size-16 ${locked ? "opacity-50 grayscale" : ""}`} />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Floor {f.id}{f.nickname ? ` · ${f.nickname}` : ""}
                  </span>
                  <span className="block truncate text-lg font-bold">{f.name}</span>
                  {locked ? <span className="block text-sm text-home-violet">{unlockLine(f.id)}</span> : null}
                </span>
                <span className="shrink-0 text-sm font-bold">
                  {here ? (
                    <span className="rounded-full bg-home-teal px-3 py-1 text-home-on-navy">You are here</span>
                  ) : earned ? (
                    <span className="inline-flex items-center gap-1 text-home-teal"><Check className="size-4" aria-hidden /> Reached</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-home-violet"><Lock className="size-4" aria-hidden /> Locked</span>
                  )}
                </span>
              </button>
              {isOpen ? (
                <div className="mt-2 rounded-2xl border bg-card p-4">
                  <p className="text-sm font-semibold">To enter {f.name}: {f.minXp.toLocaleString("en-AU")} XP{rows.length ? " plus" : ""}</p>
                  {rows.length ? <GateList rows={rows} /> : <p className="text-sm text-muted-foreground">Everyone starts here.</p>}
                  {!evidence ? <p className="mt-2 text-xs text-muted-foreground">Sample view — nothing is ticked until you sign in and do the task.</p> : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const goClass = "inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-home-teal hover:underline";

function GateList({ rows }: { rows: ReturnType<typeof gateRows> }) {
  const { setActiveModule } = useDemo();
  return (
    <ul className="mt-2 space-y-2">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-muted px-3 py-2">
          {r.done ? <Check className="size-5 text-home-teal" aria-hidden /> : <span aria-hidden className="size-5 rounded-full border-2 border-muted-foreground/40" />}
          <span className="min-w-0">
            <span className="block font-medium">{r.label}</span>
            <span className={`text-xs font-semibold ${r.done ? "text-home-teal" : "text-muted-foreground"}`}>{r.done ? "Done" : "Still needed"}</span>
          </span>
          {!r.done ? (
            r.step.to === "/equityed" ? (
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
      ))}
    </ul>
  );
}

export function NextFloorChecklist({ status, evidence }: { status: TowerStatus; evidence: TowerEvidence | null }) {
  if (!status.next) return null;
  const rows = evidence ? gateRows(status.next.id, evidence) : [];
  return (
    <section aria-labelledby="checklist" className="rounded-[2rem] border bg-card p-5 shadow-card sm:p-8">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={FLOOR_ICONS[status.next.id]} alt="" width={72} height={72} className="size-16 sm:size-20" />
        <div className="min-w-0">
          <h2 id="checklist" className="text-2xl font-bold">Getting to {status.next.name}</h2>
          <p className="text-muted-foreground">
            {status.xpToNext > 0 ? `${status.xpToNext.toLocaleString("en-AU")} more XP, plus these tasks.` : "You have enough XP — finish these tasks."}
          </p>
        </div>
      </div>
      {rows.length ? <GateList rows={rows} /> : <p className="mt-3 text-sm text-muted-foreground">Sign in to track your tasks.</p>}
    </section>
  );
}

export function NextStepCard({ status, evidence, onStage0 }: { status: TowerStatus; evidence: TowerEvidence | null; onStage0: () => void }) {
  const navigate = useNavigate();
  const { setActiveModule } = useDemo();
  const step: TowerStep | null = evidence ? nextStep(status.next?.id ?? null, evidence, status.xpToNext) : null;
  if (!step) {
    return (
      <section className="rounded-[2rem] bg-home-teal p-6 text-home-on-navy shadow-home-glow">
        <h2 className="text-2xl font-bold">{status.next ? "Sign in to see your next step" : "You reached the Penthouse"}</h2>
      </section>
    );
  }
  const go = () => {
    if (step.to === "/dashboard") return onStage0();
    if (step.module) setActiveModule(step.module);
    void navigate(step.to === "/equityed" ? { to: "/equityed", search: { open: step.module ?? 1 } } : { to: step.to });
  };
  return (
    <section aria-labelledby="next-step" className="rounded-[2rem] bg-home-teal p-6 text-home-on-navy shadow-home-glow sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-wide opacity-90">Your next step</p>
      <h2 id="next-step" className="mt-1 text-3xl font-extrabold">{step.title}</h2>
      <p className="mt-2 flex flex-wrap gap-4 text-base">
        <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden /> About {step.minutes} min</span>
        {step.xp ? <span className="inline-flex items-center gap-1"><Star className="size-4" aria-hidden /> Up to {step.xp} XP</span> : null}
      </p>
      <Button onClick={go} className="mt-5 min-h-12 bg-card px-6 text-base font-bold text-home-teal hover:bg-card/90">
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
    if (!picked) return;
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
    <section aria-labelledby="starter" className="rounded-[2rem] border-2 border-home-teal/40 bg-card p-5 shadow-card sm:p-8">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={WATCHLIST_ICONS["watchlist"]} alt="" width={72} height={72} className="size-16 sm:size-20" />
        <div className="min-w-0">
          <h2 id="starter" className="text-2xl font-bold">Pick a company you know</h2>
          <p className="text-muted-foreground">You have $10,000 practice money. You don't have to spend it today.</p>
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
                className={`grid min-h-20 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border-2 p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${picked === c.code ? "border-home-teal bg-home-teal-soft" : "border-border"} ${done ? "opacity-70" : ""}`}
              >
                <img src={WATCHLIST_ICONS[item?.sector ?? ""] ?? WATCHLIST_ICONS["watchlist"]} alt="" width={56} height={56} className="size-14" />
                <span className="min-w-0">
                  <span className="block font-mono text-lg font-bold">{c.code} {done ? <Check className="inline size-4 text-home-teal" aria-label="added" /> : null}</span>
                  <span className="block text-sm text-muted-foreground">{c.line}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {picked ? (
        <div className="mt-4 space-y-2">
          <label htmlFor="starter-reason" className="font-semibold">Why do you want to watch {picked}?</label>
          <Textarea id="starter-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. My family shops there every week and I want to see how it changes." />
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <Button onClick={save} disabled={saving || reason.trim().length < 15} className="min-h-12 bg-home-teal text-home-on-navy hover:bg-home-teal/90">
            {saving ? "Saving…" : `Add ${picked} to my Watchlist`}
          </Button>
          <p className="text-xs text-muted-foreground">At least a few words (15+ characters). Earns 10 XP.</p>
        </div>
      ) : null}
      {saved.length ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-home-amber-soft px-4 py-2 font-semibold">
          <Sparkles className="size-4 text-home-amber" aria-hidden /> First Watch badge earned · {saved.length} of 3 added
          {saved.length >= 1 ? <button type="button" onClick={onDone} className="ml-2 min-h-11 underline">Done for now</button> : null}
        </p>
      ) : null}
    </section>
  );
}
