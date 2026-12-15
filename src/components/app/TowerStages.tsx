import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, Lock, Sparkles, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { FLOORS, RADAR_FLOOR, type FloorId, type TowerEvidence, type TowerStatus } from "@/lib/equity-tower";
import { CORE_TARGET_PERCENT, guardrailCheck, HOLDING_CAP_PERCENT, MOVE_STARTERS } from "@/lib/tower-steps";
import { INSTRUMENTS, money, quote } from "@/lib/demo-market";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { useDemo } from "./DemoProvider";
import { FLOOR_ICONS } from "./EquityTower";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

function TaskShell({ id, icon, title, line, onClose, children }: { id: string; icon: string; title: string; line: string; onClose?: () => void; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6 rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
        <img src={icon} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="font-display text-2xl font-extrabold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{line}</p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full hover:bg-muted">
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function useSave() {
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function run(call: () => PromiseLike<{ error: { message: string } | null }>) {
    setSaving(true);
    setError("");
    const { error: e } = await call();
    setSaving(false);
    if (e) return setError(e.message);
    setDone(true);
    await qc.invalidateQueries({ queryKey: ["account"] });
    await qc.invalidateQueries({ queryKey: ["tower"] });
  }
  return { saving, error, done, run, reset: () => setDone(false) };
}

function Saved({ text }: { text: string }) {
  return (
    <p role="status" className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-bold text-primary">
      <Check className="size-4" aria-hidden /> {text}
    </p>
  );
}

const nameOf = (code: string) => INSTRUMENTS.find((i) => i.code === code)?.name ?? code;

function Picker({ codes, value, onPick, label }: { codes: string[]; value: string | null; onPick: (c: string) => void; label: string }) {
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {codes.map((c) => (
          <button key={c} type="button" aria-pressed={value === c} onClick={() => onPick(c)} className={`min-h-11 rounded-full border-2 px-4 font-mono text-sm font-extrabold ${value === c ? "border-primary bg-secondary text-primary" : "border-border bg-card"}`}>
            {c}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Part C1: side-by-side comparison of two Watchlist companies with one "what is different?" prompt. */
export function CompareCompanies({ onClose }: { onClose: () => void }) {
  const { state } = useDemo();
  const codes = state.watchlist;
  const [a, setA] = useState<string | null>(codes[0] ?? null);
  const [b, setB] = useState<string | null>(codes[1] ?? null);
  const [text, setText] = useState("");
  const save = useSave();
  const ok = !!a && !!b && a !== b && text.trim().length >= 30;
  const pick = (c: string) => (a === c ? setA(null) : b === c ? setB(null) : !a ? setA(c) : setB(c));
  return (
    <TaskShell id="task-compare" icon={WATCHLIST_ICONS["discover"]!} title="Compare 2 companies" line="Put two Watchlist companies side by side, then say what is different." onClose={onClose}>
      {codes.length < 2 ? (
        <p className="text-sm">Add at least two companies to your Watchlist first. <Link to="/watchlist" className="font-semibold text-primary underline">Open Watchlist</Link></p>
      ) : (
        <div className="space-y-4">
          <Picker codes={codes} value={null} onPick={pick} label={`Pick two (${[a, b].filter(Boolean).join(" and ") || "none yet"})`} />
          {a && b && a !== b ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left">
                  <tr><th className="p-3"> </th><th className="p-3 font-mono">{a}</th><th className="p-3 font-mono">{b}</th></tr>
                </thead>
                <tbody>
                  {(["name", "sector", "price", "change", "volume"] as const).map((k) => {
                    const qa = quote(a, state.day);
                    const qb = quote(b, state.day);
                    const fmt = (q: ReturnType<typeof quote>) =>
                      !q ? "—" : k === "name" ? q.name : k === "sector" ? q.sector : k === "price" ? money(q.price) : k === "change" ? `${q.change >= 0 ? "+" : ""}${q.change.toFixed(2)}%` : `${q.volume.toFixed(2)}× usual`;
                    return (
                      <tr key={k} className="border-t">
                        <th className="p-3 text-left font-semibold capitalize">{k === "change" ? "Change %" : k}</th>
                        <td className="p-3 font-mono">{fmt(qa)}</td>
                        <td className="p-3 font-mono">{fmt(qb)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
          <label htmlFor="compare-text" className="block font-semibold">What is different about these two companies?</label>
          <Textarea id="compare-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. CBA is a bank that earns from loans, while BHP digs up iron ore, so…" />
          <p className="text-xs text-muted-foreground">One or two sentences (30+ characters).</p>
          {save.error ? <p role="alert" className="text-sm text-destructive">{save.error}</p> : null}
          {save.done ? <Saved text="Comparison saved — task ticked" /> : (
            <Button className="min-h-12" disabled={!ok || save.saving} onClick={() => save.run(() => supabase.rpc("save_company_comparison", { _a: a!, _b: b!, _comparison: text }))}>
              {save.saving ? "Saving…" : "Save my comparison"}
            </Button>
          )}
        </div>
      )}
    </TaskShell>
  );
}

/** Part C2: explain one price move — company, sector or market — with sentence starters. */
export function ExplainMove({ onClose }: { onClose: () => void }) {
  const { state } = useDemo();
  const codes = [...new Set([...Object.keys(state.holdings).filter((c) => (state.holdings[c] ?? 0) > 0), ...state.watchlist])];
  const [code, setCode] = useState<string | null>(codes[0] ?? null);
  const [scope, setScope] = useState<"company" | "sector" | "market">("company");
  const [text, setText] = useState("");
  const save = useSave();
  const q = code ? quote(code, state.day) : undefined;
  const ok = !!code && text.trim().length >= 40;
  return (
    <TaskShell id="task-explain" icon={FLOOR_ICONS[4]} title="Explain a price move" line="Pick a company, decide what moved it, and explain in your own words." onClose={onClose}>
      {codes.length === 0 ? (
        <p className="text-sm">Add a company to your Watchlist first. <Link to="/watchlist" className="font-semibold text-primary underline">Open Watchlist</Link></p>
      ) : (
        <div className="space-y-4">
          <Picker codes={codes} value={code} onPick={setCode} label="Which company?" />
          {q ? (
            <p className="rounded-xl bg-muted/60 p-3 text-sm">
              <span className="font-mono font-bold">{q.code}</span> {q.name} closed at <span className="font-mono">{money(q.price)}</span>, <span className={`font-mono font-bold ${q.change >= 0 ? "text-primary" : "text-destructive"}`}>{q.change >= 0 ? "+" : ""}{q.change.toFixed(2)}%</span> on {q.volume.toFixed(2)}× usual volume.
            </p>
          ) : null}
          <fieldset>
            <legend className="font-semibold">What do you think moved it?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["company", "sector", "market"] as const).map((s) => (
                <button key={s} type="button" aria-pressed={scope === s} onClick={() => setScope(s)} className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold capitalize ${scope === s ? "border-primary bg-secondary text-primary" : "border-border bg-card"}`}>
                  {s === "company" ? "Company news" : s === "sector" ? "Its sector" : "Whole market"}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            {MOVE_STARTERS[scope].map((st) => (
              <button key={st} type="button" onClick={() => setText(st)} className="min-h-11 rounded-lg bg-secondary px-3 text-left text-sm font-medium">{st.trim()}…</button>
            ))}
          </div>
          <label htmlFor="move-text" className="block font-semibold">Your explanation (1–2 sentences)</label>
          <Textarea id="move-text" value={text} onChange={(e) => setText(e.target.value)} />
          <p className="text-xs text-muted-foreground">40+ characters. Earns 25 XP.</p>
          {save.error ? <p role="alert" className="text-sm text-destructive">{save.error}</p> : null}
          {save.done ? <Saved text="Explanation saved — task ticked" /> : (
            <Button className="min-h-12" disabled={!ok || save.saving} onClick={() => save.run(() => supabase.rpc("save_price_move_explanation", { _ticker: code!, _scope: scope, _explanation: text }))}>
              {save.saving ? "Saving…" : "Save my explanation"}
            </Button>
          )}
        </div>
      )}
    </TaskShell>
  );
}

/** Guardrail meter: four plain checks with bars toward their targets. */
export function GuardrailMeter({ evidence }: { evidence: TowerEvidence | null }) {
  const g = guardrailCheck(evidence?.holdings ?? []);
  const rows = [
    { label: `Core ETF toward ${CORE_TARGET_PERCENT}%`, value: `${g.core.percent.toFixed(0)}%`, pct: Math.min(100, (g.core.percent / CORE_TARGET_PERCENT) * 100), ok: g.core.ok },
    { label: `Biggest company ${HOLDING_CAP_PERCENT}% or less`, value: g.largest.code ? `${g.largest.code} ${g.largest.percent.toFixed(0)}%` : "None yet", pct: Math.min(100, (g.largest.percent / HOLDING_CAP_PERCENT) * 100), ok: g.largest.ok, cap: true },
    { label: "4 or more holdings", value: `${g.holdings.count}`, pct: Math.min(100, (g.holdings.count / 4) * 100), ok: g.holdings.ok },
    { label: "3 or more sectors", value: `${g.sectors.count}`, pct: Math.min(100, (g.sectors.count / 3) * 100), ok: g.sectors.ok },
  ];
  return (
    <section aria-labelledby="guardrails" data-testid="guardrail-meter" className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={FLOOR_ICONS[5]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <h2 id="guardrails" className="font-display text-2xl font-extrabold tracking-tight">Your portfolio guardrails</h2>
          <p className="mt-1 text-sm text-muted-foreground">How balanced your practice portfolio is right now.</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={r.label} className="rounded-xl bg-muted/45 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{r.label}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${r.ok ? "bg-primary text-primary-foreground" : "bg-gold-soft text-gold-foreground"}`}>{r.ok ? "On track" : "Not yet"}</span>
            </div>
            <p className="mt-1 font-mono text-xl font-extrabold">{r.value}</p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
              <div className={`h-full rounded-full ${r.cap && !r.ok ? "bg-destructive" : r.ok ? "bg-primary" : "bg-home-amber"}`} style={{ width: `${r.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <Link to="/portfolio" className="mt-4 inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline">Open Portfolio <ArrowRight className="size-4" aria-hidden /></Link>
    </section>
  );
}

/** Part C3: weekly review — snapshot, guardrail check and a thesis update per holding. */
export function WeeklyReview({ evidence, onClose }: { evidence: TowerEvidence | null; onClose: () => void }) {
  const { state } = useDemo();
  const held = Object.keys(state.holdings).filter((c) => (state.holdings[c] ?? 0) > 0);
  const [review, setReview] = useState("");
  const [updates, setUpdates] = useState<Record<string, string>>({});
  const save = useSave();
  const g = guardrailCheck(evidence?.holdings ?? []);
  const thesis = held.map((c) => `${c}: ${(updates[c] ?? "").trim()}`).join(" | ");
  const ok = review.trim().length >= 40 && held.length > 0 && held.every((c) => (updates[c] ?? "").trim().length >= 10);
  const guardLine = `Core ${g.core.percent.toFixed(0)}% (${g.core.ok ? "on track" : "below 40%"}); biggest company ${g.largest.code ?? "none"} ${g.largest.percent.toFixed(0)}% (${g.largest.ok ? "within 20%" : "over 20%"}).`;
  return (
    <TaskShell id="task-review" icon={FLOOR_ICONS[6]} title="Weekly review" line="Once a week: check your guardrails and update the thesis for each holding." onClose={onClose}>
      {held.length === 0 ? (
        <p className="text-sm">You need at least one holding to review. <Link to="/portfolio" className="font-semibold text-primary underline">Open Portfolio</Link></p>
      ) : (
        <div className="space-y-4">
          <p className="rounded-xl bg-muted/60 p-3 text-sm"><strong>Guardrail check:</strong> {guardLine}</p>
          <ul className="space-y-3">
            {held.map((c) => {
              const q = quote(c, state.day);
              return (
                <li key={c} className="rounded-xl border p-3">
                  <label htmlFor={`upd-${c}`} className="block text-sm font-semibold">
                    <span className="font-mono">{c}</span> {nameOf(c)} · {state.holdings[c]} units{q ? ` · ${money(q.price)}` : ""}
                  </label>
                  <Textarea id={`upd-${c}`} value={updates[c] ?? ""} onChange={(e) => setUpdates((u) => ({ ...u, [c]: e.target.value }))} placeholder="My thesis still holds because… / No change because…" className="mt-2" />
                </li>
              );
            })}
          </ul>
          <label htmlFor="review-text" className="block font-semibold">What did you learn this week about your portfolio?</label>
          <Textarea id="review-text" value={review} onChange={(e) => setReview(e.target.value)} />
          <p className="text-xs text-muted-foreground">Saved once per week (saving again replaces this week's). Earns 25 XP per week.</p>
          {save.error ? <p role="alert" className="text-sm text-destructive">{save.error}</p> : null}
          {save.done ? <Saved text="This week's review saved" /> : (
            <Button className="min-h-12" disabled={!ok || save.saving} onClick={() => save.run(() => supabase.rpc("save_weekly_review", { _review: `${guardLine} ${review.trim()}`, _thesis_update: thesis }))}>
              {save.saving ? "Saving…" : "Save this week's review"}
            </Button>
          )}
        </div>
      )}
    </TaskShell>
  );
}

/** Stage tools: Radar open or locked with a plain reason; competition only when the teacher enabled it. */
export function StageTools({ status }: { status: TowerStatus }) {
  const analyst = FLOORS[RADAR_FLOOR - 1]!;
  return (
    <section aria-labelledby="tools" className="grid gap-3 sm:grid-cols-2">
      <h2 id="tools" className="sr-only">Your tools</h2>
      {status.radarUnlocked ? (
        <Link to="/radar" className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-4 shadow-card hover:bg-muted/40">
          <img src={FLOOR_ICONS[4]} alt="" width={56} height={56} className="size-14 object-contain" />
          <span className="min-w-0"><span className="block font-display text-lg font-extrabold">ASX Radar is open</span><span className="text-sm text-muted-foreground">See price vs. volume quadrants</span></span>
          <ArrowRight className="size-5 text-primary" aria-hidden />
        </Link>
      ) : (
        <div className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-home-violet/30 bg-home-violet-soft p-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-home-violet text-primary-foreground"><Lock className="size-6" aria-hidden /></span>
          <span className="min-w-0"><span className="block font-display text-lg font-extrabold text-home-violet">ASX Radar is locked</span><span className="text-sm">It opens when you reach {analyst.name} (Floor {RADAR_FLOOR}), so you know the basics first.</span></span>
        </div>
      )}
      {status.competitionUnlocked ? (
        <Link to="/competition" className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-4 shadow-card hover:bg-muted/40">
          <img src={FLOOR_ICONS[7]} alt="" width={56} height={56} className="size-14 object-contain" />
          <span className="min-w-0"><span className="block font-display text-lg font-extrabold">Class competition</span><span className="text-sm text-muted-foreground">Your teacher turned this on</span></span>
          <ArrowRight className="size-5 text-primary" aria-hidden />
        </Link>
      ) : (
        <div className="grid min-h-20 grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-home-violet/30 bg-home-violet-soft p-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-home-violet text-primary-foreground"><Lock className="size-6" aria-hidden /></span>
          <span className="min-w-0"><span className="block font-display text-lg font-extrabold text-home-violet">Competition is off</span><span className="text-sm">Your teacher decides if and when your class competes.</span></span>
        </div>
      )}
    </section>
  );
}

/** Stage 3: yesterday's movers among the student's own holdings and Watchlist. */
export function YourMovers() {
  const { state } = useDemo();
  const codes = [...new Set([...Object.keys(state.holdings).filter((c) => (state.holdings[c] ?? 0) > 0), ...state.watchlist])];
  const rows = codes.map((c) => quote(c, state.day)).filter((q): q is NonNullable<typeof q> => !!q).sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 6);
  if (!rows.length) return null;
  return (
    <section aria-labelledby="movers" className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <img src={WATCHLIST_ICONS["watchlist"]} alt="" width={80} height={80} className="size-16 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
        <div className="min-w-0">
          <h2 id="movers" className="font-display text-2xl font-extrabold tracking-tight">Your companies at the last close</h2>
          <p className="mt-1 text-sm text-muted-foreground">Biggest moves among what you hold and watch — read them with the Pulse below.</p>
        </div>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((q) => (
          <li key={q.code} className="flex items-center justify-between gap-3 rounded-xl bg-muted/45 px-4 py-3">
            <span className="min-w-0"><span className="block font-mono font-extrabold">{q.code}</span><span className="block truncate text-xs text-muted-foreground">{q.sector} · {q.volume.toFixed(1)}× volume</span></span>
            <span className={`font-mono font-bold ${q.change >= 0 ? "text-primary" : "text-destructive"}`}>{q.change >= 0 ? "▲ +" : "▼ "}{q.change.toFixed(2)}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Calm promotion note: shown once per new floor on this device; never shown for staying or moving down. */
export function PromotionBanner({ userId, floor }: { userId: string; floor: FloorId }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const key = `tower-seen-floor:${userId}`;
    const seen = Number(window.localStorage.getItem(key) ?? "0");
    if (seen && floor > seen) setShow(true);
    if (floor > seen) window.localStorage.setItem(key, String(floor));
  }, [userId, floor]);
  if (!show) return null;
  const f = FLOORS[floor - 1]!;
  return (
    <section role="status" className="home-fade-in grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border-2 border-home-amber bg-gold-soft p-4 sm:p-5">
      <img src={FLOOR_ICONS[floor]} alt="" width={64} height={64} className="size-16 object-contain" />
      <div className="min-w-0">
        <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-gold-foreground"><Sparkles className="size-4" aria-hidden /> New floor</p>
        <p className="font-display text-xl font-extrabold tracking-tight">Welcome to {f.name} — Floor {floor}</p>
        <p className="text-sm">The lift has moved up and your new floor is lit.</p>
      </div>
      <button type="button" onClick={() => setShow(false)} aria-label="Dismiss" className="grid size-11 place-items-center rounded-full hover:bg-card/60"><X className="size-5" aria-hidden /></button>
    </section>
  );
}
