import { useState } from "react";
import { Check, Save, ArrowRight, Eye, CircleHelp } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { INSTRUMENTS, quote, quadrant, money, sessionLabel } from "@/lib/demo-market";
import { workshopChecks, workshopReady, workshopThesis, type Workshop } from "@/lib/equity-coach";
import { ThesisFeedbackCard } from "./ThesisFeedbackCard";

const FIELDS = [
  { key: "observation", label: "1. What do I notice?", hint: "A dated price change or Radar quadrant—not a prediction." },
  { key: "evidence", label: "2. What supports my explanation?", hint: "Relative volume, sector peers or a source I would check." },
  { key: "uncertainty", label: "3. What don’t I know?", hint: "An alternative explanation, missing evidence or a risk." },
  { key: "fit", label: "4. How does this fit my portfolio?", hint: "Concentration, ETF overlap, cash and opportunity cost." },
  { key: "review", label: "5. What will I review?", hint: "A later sample close and evidence that could change my thinking." },
] as const;

export function CoachInstrumentSelect() {
  const { coachWorkspace, setCoachWorkspace } = useDemo();
  return <div className="space-y-2"><Label htmlFor="coach-instrument">Simulation instrument</Label><Select value={coachWorkspace.draft.code} onValueChange={(code) => setCoachWorkspace((old) => ({ ...old, draft: { ...old.draft, code } }))}><SelectTrigger id="coach-instrument" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{INSTRUMENTS.map((i) => <SelectItem key={i.code} value={i.code}>{i.code} · {i.name}</SelectItem>)}</SelectContent></Select></div>;
}
export function CoachWorkshop() {
  const { state, guest, ready, coachWorkspace, setCoachWorkspace, setTradeCode, setCoachTradeThesis } = useDemo();
  const [notice, setNotice] = useState("");
  const draft = coachWorkspace.draft;
  const instrument = quote(draft.code, state.day);
  const coverage = workshopChecks(draft).filter((check) => check.recorded).length;
  const valid = workshopReady(draft);
  function change(values: Partial<Workshop>) { setCoachWorkspace((old) => ({ ...old, draft: { ...old.draft, ...values } })); setNotice(""); }
  return <div className="space-y-6 py-4">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-bold">Thesis workshop</h2><p className="mt-1 text-sm text-muted-foreground">Build an explanation. A good decision can be to wait.</p></div><span className="flex items-center gap-2 text-sm text-tone-teal"><Check className="size-4" />{coverage}/5 fields recorded</span></div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="space-y-5">
        <CoachInstrumentSelect />
        <div className="space-y-2"><Label htmlFor="coach-decision">My next step</Label><Select value={draft.decision} onValueChange={(value) => { if (value === "investigate" || value === "practice" || value === "wait") change({ decision: value }); }}><SelectTrigger id="coach-decision"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="investigate">Investigate further</SelectItem><SelectItem value="wait">Wait / no trade</SelectItem><SelectItem value="practice">Consider a practice order</SelectItem></SelectContent></Select></div>
        {FIELDS.map((field) => <div key={field.key} className="space-y-2"><Label htmlFor={`workshop-${field.key}`}>{field.label}</Label><Textarea id={`workshop-${field.key}`} value={draft[field.key]} maxLength={200} rows={2} placeholder={field.hint} onChange={(e) => change({ [field.key]: e.target.value })} /><p className="text-xs text-muted-foreground">{field.hint}</p></div>)}
        <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground"><CircleHelp className="size-4 shrink-0" />Coverage checks only whether fields are filled. It does not grade evidence quality or accuracy. {guest ? "Drafts disappear when this guest visit ends." : "Drafts and saved reasoning stay on this device, separate from your account setup."}</p>
        <div className="flex flex-wrap gap-2"><Button disabled={!valid || !ready} onClick={() => {
          setCoachWorkspace((old) => ({ ...old, entries: [{ id: crypto.randomUUID(), day: state.day, workshop: { ...old.draft } }, ...old.entries].slice(0, 30) })); setNotice("Reasoning saved. No order was placed.");
        }}><Save />Save reasoning</Button>
        {draft.decision === "practice" ? <Button asChild variant="outline" disabled={!valid || !ready}>{valid && ready ? <DemoLink to="/portfolio" onClick={() => { setTradeCode(draft.code); setCoachTradeThesis(workshopThesis(draft)); }}>Open practice ticket<ArrowRight /></DemoLink> : <span>Open practice ticket<ArrowRight /></span>}</Button> : <Button asChild variant="outline"><DemoLink to="/radar"><Eye />Investigate in Radar</DemoLink></Button>}</div>
        {notice ? <p role="status" className="text-sm text-tone-emerald">{notice}</p> : null}
      </div>
      <aside className="space-y-5 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        {instrument ? <div className="rounded-lg bg-tone-violet-soft p-4"><p className="text-xs font-bold uppercase text-tone-violet">Sample evidence · {sessionLabel(state.day)}</p><p className="mt-3 text-xl font-bold">{instrument.code} <span className="text-base">{money(instrument.price)}</span></p><p className="mt-2 text-sm">Price {instrument.change.toFixed(2)}% · RVOL {instrument.volume.toFixed(2)}×</p><p className="mt-2 text-sm font-semibold text-tone-violet">{quadrant(instrument.change, instrument.volume)}</p></div> : null}
        <div><h3 className="font-bold">An explanation, not a prediction</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">“I notice price and activity moving together. I still need evidence about the cause. I’ll compare sector peers and revisit the next sample close.”</p></div>
        <div className="border-l-2 border-tone-emerald pl-3"><p className="text-sm font-semibold">Waiting counts as thinking.</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">No rewards for trading more. No automatic orders. A practice ticket still requires your quantity, quadrant and confirmation; it fills at the next sample close.</p></div>
      </aside>
    </div>
    <section className="border-t pt-5"><h3 className="text-lg font-bold">My saved reasoning</h3>{!coachWorkspace.entries.length ? <p className="mt-2 text-sm text-muted-foreground">No reasoning saved yet.</p> : <div className="mt-3 divide-y">{coachWorkspace.entries.map((entry) => <article key={entry.id} className="space-y-3 py-4"><div className="flex flex-wrap justify-between gap-2"><p className="font-bold">{entry.workshop.code} <span className="text-xs font-normal text-muted-foreground">· {sessionLabel(entry.day)} · {entry.workshop.decision === "wait" ? "Wait / no trade" : entry.workshop.decision === "practice" ? "Consider a practice order" : "Investigate further"}</span></p><Button variant="ghost" size="sm" onClick={() => { setCoachWorkspace((old) => ({ ...old, draft: { ...entry.workshop } })); setNotice("Saved reasoning loaded into the workshop."); }}>Revisit<ArrowRight className="size-3" /></Button></div><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{workshopThesis(entry.workshop)}</p><ThesisFeedbackCard thesis={workshopThesis(entry.workshop)} /></article>)}</div>}</section>
    <section className="border-t pt-5"><h3 className="text-lg font-bold">Practice-order theses</h3>{!state.orders.some((order) => order.thesis.trim()) ? <p className="mt-2 text-sm text-muted-foreground">No practice-order thesis saved yet.</p> : <div className="mt-3 space-y-4">{[...state.orders].reverse().filter((order) => order.thesis.trim()).slice(0, 8).map((order) => <article key={order.id} className="space-y-3 rounded-xl border p-4"><p className="font-bold">{order.code} · {order.status}</p><p className="text-sm leading-relaxed">{order.thesis}</p><ThesisFeedbackCard thesis={order.thesis} /></article>)}</div>}</section>
  </div>;
}