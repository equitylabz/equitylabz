import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { ArrowRight, Check, Clock, Lock, Sparkles, Star } from "lucide-react";
import f1 from "@/assets/tower-icons/floor-1.webp.asset.json";
import f2 from "@/assets/tower-icons/floor-2.webp.asset.json";
import f3 from "@/assets/tower-icons/floor-3.webp.asset.json";
import f4 from "@/assets/tower-icons/floor-4.webp.asset.json";
import f5 from "@/assets/tower-icons/floor-5.webp.asset.json";
import f6 from "@/assets/tower-icons/floor-6.webp.asset.json";
import f7 from "@/assets/tower-icons/floor-7.webp.asset.json";
import towerArt from "@/assets/tower-icons/tower-7f-b.webp.asset.json";
import { FLOORS, type FloorId, type TowerEvidence, type TowerStatus } from "@/lib/equity-tower";
import { gateOpensInClass, gateRows, nextStep, STARTER_COMPANIES, watchlistReasonOk, type TowerStep, type TowerTarget } from "@/lib/tower-steps";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const FLOOR_ICONS: Record<FloorId, string> = { 1: f1.url, 2: f2.url, 3: f3.url, 4: f4.url, 5: f5.url, 6: f6.url, 7: f7.url };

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
      aria-controls={`floor-${floor.id}-gates`}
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

export function TowerGraphic({
  status,
  evidence,
  openFloor,
  onOpenFloor,
  onTarget,
}: {
  status: TowerStatus;
  evidence: TowerEvidence | null;
  openFloor: FloorId | null;
  onOpenFloor: (floor: FloorId | null) => void;
  onTarget?: (target: TowerTarget) => void;
}) {
  const current = status.floor.id;
  const sample = evidence?.source !== "account";
  const openFloorData = openFloor ? FLOORS[openFloor - 1]! : null;
  const openRows = openFloor && evidence ? gateRows(openFloor, evidence) : [];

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

      {openFloorData ? (
        <div id={`floor-${openFloorData.id}-gates`} className="mt-5 rounded-2xl border bg-muted/45 p-4 sm:p-5">
          <p className="text-sm font-bold">
            To enter {openFloorData.name}: {openFloorData.minXp.toLocaleString("en-AU")} XP
            {openRows.length ? " plus these tasks" : ""}
          </p>
          {openRows.length ? <GateList rows={openRows} onTarget={onTarget} /> : <p className="mt-2 text-sm text-muted-foreground">Everyone starts in the Lobby.</p>}
          {sample ? <p className="mt-3 text-xs text-muted-foreground">Sample view — sign in and complete a task to tick it off.</p> : null}
        </div>
      ) : null}
    </section>
  );
}

const goClass = "inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-primary hover:underline";

function GateList({ rows, onTarget }: { rows: ReturnType<typeof gateRows>; onTarget?: ((target: TowerTarget) => void) | undefined }) {
  const { setActiveModule } = useDemo();
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((r) => {
        const inClass = gateOpensInClass(r.key);
        return (
          <li key={r.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-card px-3 py-2">
            {r.done ? <Check className="size-5 text-primary" aria-hidden /> : <span aria-hidden className="size-5 rounded-full border-2 border-muted-foreground/40" />}
            <span className="min-w-0">
              <span className="block text-sm font-medium">{r.label}</span>
              <span className={`text-xs font-semibold ${r.done ? "text-primary" : "text-muted-foreground"}`}>{r.done ? "Done" : "Still needed"}</span>
            </span>
            {!r.done ? (
              inClass ? <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">Opens in class</span> : r.step.target && onTarget ? (
                <button type="button" onClick={() => onTarget(r.step.target!)} className={goClass}>
                  Go <ArrowRight className="size-4" aria-hidden />
                </button>
              ) : r.step.to === "/equityed" ? (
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

export function NextFloorChecklist({ status, evidence, onTarget }: { status: TowerStatus; evidence: TowerEvidence | null; onTarget?: (target: TowerTarget) => void }) {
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
      {rows.length ? <GateList rows={rows} onTarget={onTarget} /> : <p className="mt-3 text-sm text-muted-foreground">Sign in to track your tasks.</p>}
    </section>
  );
}

export function NextStepCard({ status, evidence, onTarget }: { status: TowerStatus; evidence: TowerEvidence | null; onTarget: (target: TowerTarget) => void }) {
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
    if (step.target) return onTarget(step.target);
    if (step.to === "/dashboard") return onTarget("stage0");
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

/** Compact tower summary used on phones above the Next step; the full building follows further down. */
export function TowerSummary({ status }: { status: TowerStatus }) {
  const pct = status.next ? Math.min(100, Math.max(0, Math.round(((status.xp - status.floor.minXp) / Math.max(1, status.next.minXp - status.floor.minXp)) * 100))) : 100;
  return (
    <section aria-label="Your floor" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border bg-card p-4 shadow-card">
      <img src={FLOOR_ICONS[status.floor.id]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card" />
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Equity Tower · Floor {status.floor.id} of 7</p>
        <p className="truncate font-display text-xl font-extrabold tracking-tight">{status.floor.name}</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={status.next ? `XP toward ${status.next.name}` : "Top floor"}>
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{status.next ? `${status.xpToNext.toLocaleString("en-AU")} XP to ${status.next.name}` : "You reached the Penthouse"}</p>
      </div>
    </section>
  );
}
