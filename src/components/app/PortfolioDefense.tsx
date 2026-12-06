import { useState } from "react";
import { Check, LockKeyhole, FileCheck2, BookOpen, ShieldCheck } from "lucide-react";
import { DemoLink as Link } from "./DemoLink";
import { useDemo } from "./DemoProvider";
import { useDefense } from "@/hooks/use-defense";
import { simulationMetrics } from "@/lib/competition";
import { defenseInputSchema, wordCount, DEFENSE_XP } from "@/lib/competition-defense";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function PortfolioDefense() {
  const { state, ready } = useDemo();
  const defense = useDefense();
  const [selected, setSelected] = useState<string[]>([]);
  const [body, setBody] = useState("");
  const metrics = simulationMetrics(state);
  const theses = state.orders.filter((o) => o.thesis.trim().length >= 20);
  const words = wordCount(body);
  const input = { body, evidence: theses.filter((o) => selected.includes(o.id)).map((o) => ({ id: o.id, ticker: o.code, text: o.thesis })), strategy: { corePercent: metrics.corePercent, diversification: metrics.diversification, mastery: metrics.mastery, completed: metrics.completed } };
  const valid = defenseInputSchema.safeParse(input).success;
  if (defense.loading) return <p role="status" className="py-8 text-muted-foreground">Loading your saved defense…</p>;
  if (defense.error) return <div role="alert" className="space-y-3 py-6"><p>Your saved defense could not be loaded. No new submission has been made.</p><Button variant="outline" onClick={() => void defense.retry()}>Try again</Button></div>;
  if (defense.saved) {
    const saved = defense.saved;
    const at = "at" in saved ? saved.at : saved.submitted_at;
    const endorsed = "endorsed" in saved ? saved.endorsed : Boolean(saved.endorsed_at);
    return <section className="space-y-6" aria-label="Submitted portfolio defense">
      <div className="flex flex-wrap items-center justify-between gap-4 border-y bg-tone-emerald-soft px-4 py-5"><div className="flex items-center gap-3"><FileCheck2 className="size-8 text-tone-emerald" /><div><h2 className="text-xl font-bold">Defense submitted</h2><p className="mt-1 text-xs text-muted-foreground">{new Date(at).toLocaleString("en-AU", { timeZone: "Australia/Brisbane" })} AEST · Locked record</p></div></div><span className="text-sm font-bold text-tone-emerald">{defense.sample ? "Sample · no account XP" : `+${DEFENSE_XP} XP · once only`}</span></div>
      <StrategySummary core={saved.strategy.corePercent} diversification={saved.strategy.diversification} />
      <section><h3 className="flex items-center gap-2 font-bold"><BookOpen className="size-4 text-tone-sky" />Selected evidence</h3><div className="mt-3 grid gap-3 sm:grid-cols-3">{saved.evidence.map((e) => <article key={e.id} className="rounded-lg border bg-card p-4"><p className="font-bold text-tone-teal">{e.ticker}</p><p className="mt-2 text-sm leading-relaxed">{e.text}</p></article>)}</div></section>
      <section className="border-t pt-5"><h3 className="font-bold">Your written defense</h3><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">{saved.body}</p><p className="mt-3 text-xs text-muted-foreground">{wordCount(saved.body)} words · Self-reported simulation evidence, not independently verified</p></section>
      <div className="flex items-start gap-3 border-t pt-4 text-sm"><ShieldCheck className="size-5 shrink-0 text-tone-violet" /><p>{endorsed ? "Endorsed for proposed final review." : "Awaiting educator review. Your class teacher can review the submission if you belonged to their class when submitting."} No confirmed state-final or JCU admission is granted.</p></div>
    </section>;
  }
  return <form onSubmit={(e) => { e.preventDefault(); if (valid && !defense.pending) defense.submit(input); }} className="space-y-7">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-tone-violet">Capstone · evidence, strategy, reflection</p><h2 className="mt-2 text-2xl font-bold">Defend your decisions</h2><p className="mt-2 text-sm text-muted-foreground">A reasoned explanation matters more than a lucky return.</p></div><span className="rounded-sm bg-tone-emerald-soft px-3 py-2 text-sm font-bold text-tone-emerald">{defense.sample ? `Sample reward · ${DEFENSE_XP} XP preview` : `+${DEFENSE_XP} XP once`}</span></div>
    <section className="border-t pt-5"><Step number={1} title="Select your evidence" /><p className="mt-2 text-sm text-muted-foreground">1–3 logged Radar theses · {selected.length}/3 selected</p>
      {theses.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{theses.map((o) => <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-lg border bg-card p-4"><Checkbox aria-label={`Select ${o.code} thesis ${o.id}`} checked={selected.includes(o.id)} disabled={defense.pending || (!selected.includes(o.id) && selected.length >= 3)} onCheckedChange={(checked) => setSelected((old) => checked ? [...old, o.id] : old.filter((id) => id !== o.id))} /><span className="min-w-0"><span className="block text-sm font-bold text-tone-teal">{o.code} · {o.status}</span><span className="mt-1 block break-words text-sm leading-relaxed">{o.thesis}</span></span></label>)}</div> : <div className="mt-4 border-l-2 border-tone-sky bg-tone-sky-soft p-4"><p className="text-sm">No logged theses yet.</p><Button asChild variant="outline" className="mt-3"><Link to="/portfolio">Open Portfolio</Link></Button></div>}
    </section>
    <section className="border-t pt-5"><Step number={2} title="Review your core–satellite strategy" /><div className="mt-4"><StrategySummary core={metrics.corePercent} diversification={metrics.diversification} /></div><p className="mt-3 text-xs text-muted-foreground">Current simulated allocation. ASX 100 benchmark weights have not been supplied; no benchmark allocation comparison is shown.</p></section>
    <section className="border-t pt-5"><Step number={3} title="Write your portfolio defense" /><ol className="mt-3 grid gap-3 text-sm md:grid-cols-3">{["How did your core ETF allocation manage downside risk?", "Which Radar quadrant observation was most useful, and what limited its reliability?", "What did your post-trade reflections teach you?"].map((prompt, i) => <li key={prompt} className="border-l-2 border-tone-violet pl-3"><span className="font-semibold text-tone-violet">{String.fromCharCode(97 + i)}. </span>{prompt}</li>)}</ol><div className="mt-5 space-y-2"><Label htmlFor="portfolio-defense-body">Written defense · 150–300 words</Label><Textarea id="portfolio-defense-body" value={body} onChange={(e) => setBody(e.target.value)} disabled={defense.pending} maxLength={15000} rows={10} className="leading-7" aria-describedby="defense-word-count" /><p id="defense-word-count" role="status" className={`text-right text-xs font-semibold ${words >= 150 && words <= 300 ? "text-tone-emerald" : "text-muted-foreground"}`}>{words} / 150–300 words</p></div></section>
    <div className="flex flex-wrap items-start justify-between gap-4 border-t pt-5"><p className="max-w-lg text-xs leading-relaxed text-muted-foreground">Submission locks your text and evidence. {defense.sample ? "This is a presentation record only; no account XP or real teacher record is created." : "Saved to your account and shared only with your assigned, approved class teacher. Do not include names, contact details or private family information."}</p><Button type="submit" disabled={!ready || !valid || defense.pending}><LockKeyhole className="size-4" />{defense.pending ? "Submitting…" : defense.sample ? "Submit sample defense" : "Submit portfolio defense"}</Button></div>
  </form>;
}
function Step({ number, title }: { number: number; title: string }) {
  return <h3 className="flex items-center gap-3 text-lg font-bold"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tone-violet-soft text-sm text-tone-violet">{number}</span>{title}</h3>;
}
function StrategySummary({ core, diversification }: { core: number; diversification: number }) {
  return <dl className="grid grid-cols-2 gap-5 border-y py-4"><div><dt className="text-xs text-muted-foreground">Core ETF allocation · target ≥40%</dt><dd className="mt-2 flex items-center gap-2 text-2xl font-bold text-tone-teal">{core.toFixed(1)}%{core >= 40 ? <Check className="size-5" /> : null}</dd></div><div><dt className="text-xs text-muted-foreground">Diversification health</dt><dd className="mt-2 text-2xl font-bold text-tone-violet">{Math.round(diversification)}<span className="text-sm font-normal text-muted-foreground"> / 100</span></dd></div></dl>;
}