import { useState, type FormEvent } from "react";
import { Building2, Users, Plus, Copy, Download, ClipboardCheck, Shield, GraduationCap, ArrowUpDown, Clock, Check, PieChart } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { BentoIcon, type BentoKind } from "./BrandIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Progress } from "@/components/ui/progress";
import { acknowledge, assessmentCsv, cohortLearners, learnerKey, learnerMeetsCriteria, newSampleCode, RUBRIC_LEVELS, CRITERIA, sampleConsent, selectedCohort, type Cohort, type Learner, type Feedback } from "@/lib/education-ecosystem";
import { money } from "@/lib/demo-market";
import { JcuCredentialModal } from "./JcuCredentialModal";
import { ACARA_V9 } from "@/lib/module-kits";
import { EducationDefenseReview } from "./PortfolioDefenseReview";
import { StudentScoreCard } from "./StudentScoreCard";
import { sampleScoreCard } from "@/lib/student-card";

const criterionLabels = { evidence: "Evidence & comparison", uncertainty: "Risk & uncertainty", reflection: "Reflection & revision" };
const rubricCodes = { evidence: "AC9HE9S02", uncertainty: "AC9HE9K05", reflection: "AC9HE10S04" };
const localTime = (at: string) => new Date(at).toLocaleString("en-AU", { timeZone: "Australia/Brisbane", dateStyle: "medium", timeStyle: "short" }) + " AEST";

function CohortSelector({ create = false }: { create?: boolean }) {
  const { education, setEducation } = useDemo();
  const cohort = selectedCohort(education);
  const schools = [...new Set(education.cohorts.map((c) => c.school))];
  if (!cohort) return null;
  return <div className="grid gap-3 border-y py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
    <div className="min-w-0 space-y-1.5"><Label htmlFor="demo-school">School · fictional</Label>
      <Select value={cohort.school} onValueChange={(school) => { const next = education.cohorts.find((c) => c.school === school); if (next) setEducation((old) => ({ ...old, selectedCohort: next.id })); }}>
        <SelectTrigger id="demo-school"><Building2 className="mr-2 size-4 shrink-0 text-tone-sky" /><SelectValue /></SelectTrigger>
        <SelectContent>{schools.map((school) => <SelectItem key={school} value={school}>{school}</SelectItem>)}</SelectContent>
      </Select>
    </div>
    <div className="min-w-0 space-y-1.5"><Label htmlFor="demo-cohort">Class cohort</Label>
      <Select value={cohort.id} onValueChange={(id) => setEducation((old) => ({ ...old, selectedCohort: id }))}>
        <SelectTrigger id="demo-cohort"><SelectValue /></SelectTrigger>
        <SelectContent>{education.cohorts.filter((c) => c.school === cohort.school).map((c) => <SelectItem key={c.id} value={c.id}>{c.name} · {c.code}</SelectItem>)}</SelectContent>
      </Select>
    </div>
    {create ? <div className="flex items-end"><CreateCohort school={cohort.school} /></div> : null}
  </div>;
}

function CreateCohort({ school }: { school: string }) {
  const { education, setEducation, ready } = useDemo();
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<Cohort | null>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;
    if (education.cohorts.length >= 100) { toast.error("This sample workspace has reached 100 cohorts."); return; }
    try {
      const code = newSampleCode(education.cohorts.map((c) => c.code));
      const cohort: Cohort = { id: `sample-${code}`, school, name, code, track: form.get("track") === "senior" ? "senior" : "foundation" };
      setEducation((old) => ({ ...old, cohorts: [...old.cohorts, cohort], selectedCohort: cohort.id }));
      setCreated(cohort);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't create sample cohort"); }
  }
  async function copyInvite() {
    if (!created) return;
    try { await navigator.clipboard.writeText(`${window.location.origin}/demo?panel=student&cohort=${created.code}`); toast.success("Sample preview link copied; it does not enrol a student"); }
    catch { toast.error("Copy is unavailable. Select and copy the preview link below."); }
  }
  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setCreated(null); }}>
    <DialogTrigger asChild><Button variant="outline" disabled={!ready}><Plus />Create class cohort</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto">
      <DialogTitle>{created ? "Sample cohort created" : "Create a sample class cohort"}</DialogTitle>
      <DialogDescription>{school} · Presentation only, not a real school class or enrolment code.</DialogDescription>
      {created ? <div className="space-y-4"><h3 className="font-semibold">{created.name}</h3><div className="border-y bg-tone-sky-soft py-5 text-center"><p className="text-xs text-muted-foreground">Sample join code</p><p className="mt-2 font-mono text-3xl font-bold text-tone-sky">{created.code}</p></div><p className="break-all text-xs text-muted-foreground">{typeof window === "undefined" ? "" : window.location.origin}/demo?panel=student&amp;cohort={created.code}</p><Button onClick={copyInvite} variant="outline"><Copy />Copy sample invite link</Button><p className="text-xs text-muted-foreground">Guest cohorts clear on reload. Real class codes are still created by approved teachers in Competition.</p></div>
        : <form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="new-cohort-name">Class name</Label><Input id="new-cohort-name" name="name" required maxLength={60} placeholder="Year 10 Commerce C" /></div><div className="space-y-2"><Label htmlFor="new-cohort-track">Curriculum track</Label><Select name="track" defaultValue="foundation"><SelectTrigger id="new-cohort-track"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="foundation">Years 9–10 Foundation</SelectItem><SelectItem value="senior">Years 11–12 Senior</SelectItem></SelectContent></Select></div><Button type="submit"><Plus />Generate sample code</Button></form>}
    </DialogContent>
  </Dialog>;
}

function ConsentBadge({ cohortId, learnerId }: { cohortId: string; learnerId: string }) {
  const { education } = useDemo();
  const approved = sampleConsent(education, cohortId, learnerId, "participation") && sampleConsent(education, cohortId, learnerId, "challenge");
  return <span className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-semibold ${approved ? "bg-tone-emerald-soft text-tone-emerald" : "bg-tone-amber-soft text-tone-amber"}`}><Shield className="size-3" />{approved ? "Sample acknowledged" : "Sample pending"}</span>;
}

export function EducationTeacherboard() {
  const { state, education, setEducation, ready } = useDemo();
  const cohort = selectedCohort(education);
  const [sort, setSort] = useState("handle");
  const [inspected, setInspected] = useState<string | null>(null);
  if (!cohort) return null;
  const learners = cohortLearners(cohort, state);
  const student = learners.find((s) => s.id === inspected);
  const sorted = [...learners].sort((a, b) => sort === "mastery" ? b.mastery - a.mastery : sort === "diversification" ? b.diversification - a.diversification : sort === "modules" ? b.completed - a.completed : sort === "theses" ? b.theses.length - a.theses.length : a.handle.localeCompare(b.handle));
  const average = (key: "mastery" | "diversification") => Math.round(learners.reduce((sum, s) => sum + s[key], 0) / Math.max(learners.length, 1));
  const acknowledged = learners.filter((s) => sampleConsent(education, cohort.id, s.id, "participation") && sampleConsent(education, cohort.id, s.id, "challenge")).length;
  const eligible = learners.filter(learnerMeetsCriteria).length;
  function exportCsv() {
    if (!cohort) return;
    const url = URL.createObjectURL(new Blob([assessmentCsv(cohort, learners, education)], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = `Equitylabz-sample-ACARA-QCAA-${cohort.code}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="space-y-6">
    <PageHeader title="Educator Teacherboard" intro="Fictional schools & cohorts · Sample analytics · No real school or student records" />
    <CohortSelector create />
    <section className="space-y-3" aria-labelledby="curriculum-track-heading">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="curriculum-track-heading" className="flex items-center gap-2 font-semibold"><GraduationCap className="size-5 text-tone-teal" />Curriculum track</h2><span className="font-mono text-xs text-muted-foreground">Sample code {cohort.code}</span></div>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Curriculum track">
        {(["foundation", "senior"] as const).map((track) => <Button key={track} disabled={!ready} variant={cohort.track === track ? "default" : "outline"} aria-pressed={cohort.track === track} className="h-auto justify-start whitespace-normal px-4 py-3 text-left" onClick={() => setEducation((old) => ({ ...old, cohorts: old.cohorts.map((c) => c.id === cohort.id ? { ...c, track } : c) }))}>{cohort.track === track ? <Check className="shrink-0" /> : <GraduationCap className="shrink-0" />}<span>{track === "foundation" ? "Years 9–10 Foundation Track" : "Years 11–12 Senior Track"}</span></Button>)}
      </div>
      <p className="text-sm text-muted-foreground">{cohort.track === "foundation" ? "ETFs, compounding, scam prevention and diversification. ACARA v9 Economics & Business: draft mapping." : "All ten modules, evidence-based reasoning and ethical decisions. QCAA Business / Economics: draft mapping. Proposed pathway benchmark: 75% mastery; JCU recognition is unconfirmed."}</p>
    </section>
    <dl className="grid grid-cols-2 gap-3 border-y py-5 lg:grid-cols-5">
      {[{ label: "Learners · sample", value: learners.length, kind: "teacher" as BentoKind, tone: "text-tone-sky" }, { label: "Acknowledged · sample", value: `${Math.round(acknowledged / Math.max(learners.length, 1) * 100)}%`, kind: "parent" as BentoKind, tone: "text-tone-teal" }, { label: "Avg diversification", value: `${average("diversification")}/100`, kind: "balance" as BentoKind, tone: "text-tone-amber" }, { label: "Avg mastery", value: `${average("mastery")}%`, kind: "learn" as BentoKind, tone: "text-tone-emerald" }, { label: "Meet draft criteria", value: eligible, kind: "thesis" as BentoKind, tone: "text-tone-violet" }].map((m) => <div key={m.label} className="min-w-0 space-y-2 rounded-2xl border bg-card p-3 shadow-card"><BentoIcon kind={m.kind} /><dt className="text-xs text-muted-foreground">{m.label}</dt><dd className={`font-mono text-2xl font-bold tabular-nums ${m.tone}`}>{m.value}</dd></div>)}
    </dl>
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Class learning roster</h2><Button variant="outline" onClick={exportCsv}><Download />Export ACARA/QCAA assessment CSV</Button></div>
      <div className="flex items-center gap-2"><ArrowUpDown className="size-4 text-muted-foreground" /><Label htmlFor="roster-sort">Sort by</Label><Select value={sort} onValueChange={setSort}><SelectTrigger id="roster-sort" className="w-52"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="handle">Handle · A–Z</SelectItem><SelectItem value="mastery">Mastery · highest first</SelectItem><SelectItem value="diversification">Diversification · highest first</SelectItem><SelectItem value="modules">Modules · most first</SelectItem><SelectItem value="theses">Theses · most first</SelectItem></SelectContent></Select></div>
      <div className="surface-data overflow-x-auto rounded-2xl border shadow-card"><table className="w-full text-left text-sm"><thead className="bg-muted text-xs text-muted-foreground"><tr>{["Learner handle", "Acknowledgement", "Modules", "Mastery", "Diversification", "Theses", "Feedback"].map((h) => <th key={h} className="whitespace-nowrap px-3 py-3">{h}</th>)}</tr></thead><tbody>{sorted.map((s) => <tr key={s.id} className="border-t"><td className="px-3 py-4 font-semibold">{s.handle}<span className="mt-1 block text-[10px] font-normal text-muted-foreground">{s.id === "simulation" ? "Current device progress" : "Fictional learner"}</span></td><td className="px-3 py-4"><ConsentBadge cohortId={cohort.id} learnerId={s.id} /></td><td className="px-3 py-4">{s.completed}/10</td><td className="px-3 py-4 font-semibold text-tone-teal">{Math.round(s.mastery)}%</td><td className="px-3 py-4">{s.diversification}/100</td><td className="px-3 py-4">{s.theses.length}</td><td className="px-3 py-4"><Button variant="outline" size="sm" onClick={() => setInspected(s.id)} aria-label={`Score card & grade ${s.handle}`}><ClipboardCheck />Score card & grade</Button>{education.feedback[learnerKey(cohort.id, s.id)] ? <span className="mt-1 block text-[10px] text-tone-teal">Feedback saved</span> : null}</td></tr>)}</tbody></table></div>
      <p className="text-xs text-muted-foreground">Acknowledgements are sample-only, not verified guardian consent. Meeting draft criteria does not establish JCU, QTAC or bursary eligibility. Handles are pseudonyms, not anonymous data.</p>
    </section>
    <EducationDefenseReview />
    <Sheet open={Boolean(student)} onOpenChange={(open) => { if (!open) setInspected(null); }}><SheetContent className="w-full overflow-y-auto sm:max-w-2xl">{student ? <LearnerGrading key={learnerKey(cohort.id, student.id)} cohort={cohort} learner={student} learners={learners} /> : <SheetTitle>Student reasoning</SheetTitle>}</SheetContent></Sheet>
  </div>;
}

function LearnerGrading({ cohort, learner, learners }: { cohort: Cohort; learner: Learner; learners: Learner[] }) {
  const { state, education, setEducation, ready } = useDemo();
  const key = learnerKey(cohort.id, learner.id);
  const saved = education.feedback[key];
  const [draft, setDraft] = useState<Omit<Feedback, "at">>(() => saved ?? { evidence: "Emerging", uncertainty: "Emerging", reflection: "Emerging", note: "" });
  const [savedAt, setSavedAt] = useState(saved?.at ?? "");
  function save(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const at = new Date().toISOString(); setEducation((old) => ({ ...old, feedback: { ...old.feedback, [key]: { ...draft, at } } })); setSavedAt(at); toast.success("Sample rubric feedback saved on this device"); }
  return <div className="space-y-5"><SheetTitle className="pr-6">{learner.handle} · reasoning & feedback</SheetTitle><SheetDescription>{cohort.name} · Fictional class record · Curriculum mapping pending educator review</SheetDescription>
    <StudentScoreCard card={sampleScoreCard(learner, learners, state)} classInfo={{ name: cohort.name, code: cohort.code }} />
    <section className="space-y-2"><h3 className="font-bold">One-sentence Radar theses</h3>{learner.theses.length ? learner.theses.map((t, i) => <div key={i} className="border-l-2 border-tone-sky bg-tone-sky-soft p-3 text-sm"><p className="font-semibold text-tone-sky">{t.ticker}</p><p className="mt-1">{t.text}</p></div>) : <p className="text-sm text-muted-foreground">No theses logged yet.</p>}</section>
    <section className="border-t pt-4"><h3 className="font-bold">Post-trade reflections</h3>{learner.reflections.length ? learner.reflections.map((r, i) => <p key={i} className="mt-2 text-sm">{r}</p>) : <p className="mt-2 text-sm text-muted-foreground">No reflection saved yet.</p>}</section>
    <section className="border-t pt-4"><h3 className="font-bold">Portfolio allocation · virtual</h3><dl className="mt-2 divide-y">{learner.allocation.map((a) => <div key={a.label} className="flex justify-between gap-3 py-2 text-sm"><dt>{a.label}</dt><dd className="font-semibold">{money(a.value)}</dd></div>)}</dl></section>
    <form onSubmit={save} className="space-y-4 border-t pt-4"><h3 className="font-bold">Structured rubric</h3><p className="text-xs text-muted-foreground">ACARA v9 inquiry, analysis and evaluation / QCAA reasoning · draft criteria, not an official grading standard.</p><p className="text-xs text-muted-foreground">Emerging: identifies an observation. Developing: offers a partial explanation. Proficient: compares evidence and acknowledges limits. Exemplary: evaluates counter-evidence and revises reasoning.</p>{CRITERIA.map((criterion) => <div key={criterion} className="space-y-1.5"><Label htmlFor={`rubric-${criterion}`}>{criterionLabels[criterion]}</Label><p className="text-[11px] text-muted-foreground">{rubricCodes[criterion]} · draft mapping: {ACARA_V9[rubricCodes[criterion]]}</p><Select value={draft[criterion]} onValueChange={(value) => { const level = RUBRIC_LEVELS.find((l) => l === value); if (level) setDraft((old) => ({ ...old, [criterion]: level })); }}><SelectTrigger id={`rubric-${criterion}`}><SelectValue /></SelectTrigger><SelectContent>{RUBRIC_LEVELS.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent></Select></div>)}
      <div className="space-y-1.5"><Label htmlFor="rubric-note">Teacher feedback · sample</Label><Textarea id="rubric-note" value={draft.note} onChange={(e) => setDraft((old) => ({ ...old, note: e.target.value }))} maxLength={1000} rows={3} placeholder="What evidence is strong? What should the learner revisit?" /></div><Button type="submit" disabled={!ready}><Check />Save sample feedback</Button>{savedAt ? <p role="status" className="text-xs text-tone-teal">Saved {localTime(savedAt)} · device only</p> : null}
    </form>
  </div>;
}

export function EducationParentCompanion() {
  const { state, education } = useDemo();
  const cohort = selectedCohort(education);
  if (!cohort) return null;
  return <div className="space-y-6"><PageHeader title="Parent Companion" intro="Read-only learning preview · Fictional guardian review · No access to real student records" /><CohortSelector /><ParentLearner key={cohort.id} cohort={cohort} learners={cohortLearners(cohort, state)} /></div>;
}
function ParentLearner({ cohort, learners }: { cohort: Cohort; learners: Learner[] }) {
  const { education, setEducation, ready } = useDemo();
  const [learnerId, setLearnerId] = useState(learners[0]?.id ?? "");
  const learner = learners.find((s) => s.id === learnerId) ?? learners[0];
  if (!learner) return null;
  const events = education.consentEvents.filter((e) => e.cohortId === cohort.id && e.learnerId === learner.id);
  const feedback = education.feedback[learnerKey(cohort.id, learner.id)];
  return <div className="space-y-6">
    <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="space-y-1.5"><Label htmlFor="parent-learner">Sample learner</Label><Select value={learner.id} onValueChange={setLearnerId}><SelectTrigger id="parent-learner"><SelectValue /></SelectTrigger><SelectContent>{learners.map((s) => <SelectItem key={s.id} value={s.id}>{s.handle}</SelectItem>)}</SelectContent></Select></div><ConsentBadge cohortId={cohort.id} learnerId={learner.id} /></div>
    <section className="border-y py-5"><h2 className="flex items-center gap-2 text-xl font-bold"><GraduationCap className="size-5 text-tone-teal" />Learning progress</h2><dl className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-4">{[{ label: "Modules passed", value: `${learner.completed}/10` }, { label: "Mastery checks", value: `${Math.round(learner.mastery)}%` }, { label: "Diversification health", value: `${learner.diversification}/100` }, { label: "Theses / reflections", value: `${learner.theses.length} / ${learner.reflections.length}` }].map((s) => <div key={s.label}><dt className="text-xs text-muted-foreground">{s.label}</dt><dd className="mt-1 text-2xl font-bold text-tone-teal">{s.value}</dd></div>)}</dl><Progress value={learner.completed * 10} className="mt-5" aria-label="Sample learner module progress" />{feedback ? <div className="mt-4 border-t pt-4 text-sm"><h3 className="font-semibold">Teacher feedback · sample</h3><p className="mt-1 text-muted-foreground">Evidence: {feedback.evidence} · Uncertainty: {feedback.uncertainty} · Reflection: {feedback.reflection}</p>{feedback.note ? <p className="mt-2">{feedback.note}</p> : null}</div> : null}</section>
    <section><h2 className="flex items-center gap-2 text-xl font-bold"><Shield className="size-5 text-tone-sky" />A protected practice environment</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm"><li>$10,000 in virtual money. No real brokerage account, deposits or investment losses.</li><li>Fictional end-of-day ASX company and ETF examples. Orders fill straight away at the latest closing price.</li><li>Every order needs reasoning. A 20% single-company cap limits concentration; 40% ETFs is a learning target.</li><li>No advertisements. Learning focuses on evidence and uncertainty, not stock tips.</li></ul></section>
    <section className="border-y py-5"><h2 className="text-xl font-bold">Sample guardian acknowledgements</h2><p className="mt-2 text-sm text-muted-foreground">These switches demonstrate a review workflow only. The guardian's identity is not checked, no valid consent is collected, and no student information is authorised for sharing.</p>
      {([{ scope: "participation", label: "Classroom simulation & curriculum participation", detail: "Sample review of virtual trading, learning activities and classroom participation." }, { scope: "challenge", label: "Challenge & proposed learning pathway participation", detail: "Sample review only. State challenge access and JCU recognition remain coming soon." }] as const).map((item) => <div key={item.scope} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b py-4 last:border-0"><div><Label htmlFor={`sample-${item.scope}`} className="leading-relaxed">{item.label}</Label><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></div><Switch id={`sample-${item.scope}`} disabled={!ready} checked={sampleConsent(education, cohort.id, learner.id, item.scope)} onCheckedChange={(approved) => setEducation((old) => acknowledge(old, cohort.id, learner.id, item.scope, approved, new Date().toISOString()))} /></div>)}
      <p className="mt-2 text-xs font-semibold text-tone-amber">ST4S privacy review: coming soon · Not “parent consent verified”</p>
    </section>
    <section><h2 className="flex items-center gap-2 font-bold"><Clock className="size-4 text-tone-slate" />Sample acknowledgement history</h2><p className="mt-1 text-xs text-muted-foreground">Device-local history, not an auditable school consent register. Most recent ten shown.</p>{events.length ? <ol className="mt-3 divide-y">{events.slice(-10).reverse().map((e, i) => <li key={`${e.at}-${i}`} className="flex flex-wrap justify-between gap-2 py-3 text-xs"><span className="font-semibold">{e.scope === "participation" ? "Classroom participation" : "Challenge / pathway"} · {e.approved ? "Sample acknowledged" : "Sample withdrawn"}</span><time dateTime={e.at} className="text-muted-foreground">{localTime(e.at)}</time></li>)}</ol> : <p className="mt-3 text-sm text-muted-foreground">No sample acknowledgements recorded.</p>}</section>
    <section className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"><div><h2 className="font-bold">Learning & future pathways</h2><p className="mt-1 text-sm text-muted-foreground">Equitylabz learning record; university, QTAC and bursary recognition is unconfirmed.</p></div><JcuCredentialModal /></section>
  </div>;
}
