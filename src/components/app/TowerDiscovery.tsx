import { useState } from "react";
import { BriefcaseBusiness, GraduationCap, Sparkles, Building2, ArrowLeft, ArrowRight, Check, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FLOORS, type FloorId, type TowerStatus, type TowerEvidence } from "@/lib/equity-tower";
import { FLOOR_BRIEFINGS, journeyEvidence, rooftopProgress } from "@/lib/tower-journey";
import { useDemo } from "./DemoProvider";

type Icons = Record<FloorId, string>;
const SKILLS: Record<FloorId, string> = {
  1: "Curiosity, listening, asking clear questions and everyday numeracy.",
  2: "Customer communication, accuracy, confidentiality and explaining everyday money.",
  3: "Understanding goals, explaining risk, checking information and building trust.",
  4: "Research, interpreting data, comparing evidence and communicating uncertainty.",
  5: "Long-term thinking, diversification, judgement and reviewing decisions.",
  6: "Listening to goals, planning, explaining trade-offs and ethical judgement.",
  7: "Monitoring investments, managing risk, explaining strategy and accountability.",
};
export function TowerCareerStory({ floor, status, icons, onClose }: { floor: FloorId; status: TowerStatus; icons: Icons; onClose: () => void }) {
  const brief = FLOOR_BRIEFINGS[floor];
  const job = FLOORS[floor - 1]!;
  const panels = [
    { title: "Who works here", Icon: BriefcaseBusiness, text: brief.who },
    { title: "Study pathways", Icon: GraduationCap, text: `${brief.subjects} can help at school. ${brief.pathway} Entry requirements vary by employer and course.` },
    { title: "Skills you build", Icon: Sparkles, text: SKILLS[floor] },
    { title: "Where people work", Icon: Building2, text: `${brief.work}. These are examples of career settings, not current job vacancies.` },
  ];
  return <section id="tower-career-story" aria-label={`Career story: ${job.name}`} className="min-w-0 rounded-3xl border-2 border-primary/25 bg-card p-5 shadow-card sm:p-6">
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
      <img src={icons[floor]} alt="" className="size-16 rounded-2xl bg-secondary object-contain" width={64} height={64} />
      <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Meet the workplace · F{floor}</p><h3 className="font-display text-2xl font-extrabold">{job.name}</h3></div>
      <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close career story"><X aria-hidden /></Button>
    </div>
    {floor > status.floor.id ? <p className="mt-4 rounded-xl bg-home-violet-soft p-3 text-sm font-semibold text-home-violet"><Lock className="mr-2 inline size-4" aria-hidden />Career preview — learning tasks still locked</p> : null}
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {panels.map(({ title, Icon, text }) => <div key={title} className="rounded-2xl bg-secondary/60 p-4"><Icon className="mb-3 size-7 text-primary" aria-hidden /><h4 className="font-display text-lg font-bold">{title}</h4><p className="mt-2 text-sm leading-relaxed">{text}</p></div>)}
    </div>
    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">General career exploration, not a promise of employment, a course place or school credit. Floor titles are learning roles, not professional qualifications.</p>
    <a className="mt-3 inline-block min-h-11 text-xs font-semibold text-primary underline" href="https://www.jobsandskills.gov.au/data/occupation-and-industry-profiles/occupations-anzsco/2223-financial-investment-advisers-and-managers" target="_blank" rel="noreferrer">Explore official career profiles · Jobs and Skills Australia</a>
    <Button variant="outline" className="mt-2 min-h-11 w-full" onClick={onClose}><ArrowLeft aria-hidden />Back to my floor tasks</Button>
  </section>;
}

export function TowerFinale({ status, evidence, icons }: { status: TowerStatus; evidence: TowerEvidence | null; icons: Icons }) {
  const { state } = useDemo();
  const [tour, setTour] = useState<number | null>(null);
  const roof = rooftopProgress(status, evidence);
  const stories = journeyEvidence(evidence, state?.orders ?? [], state?.reflections ?? {});
  const f = tour === null ? null : FLOORS[tour];
  return <section aria-label="The rooftop" className="mt-6 rounded-3xl border border-home-amber/50 bg-home-amber-soft p-5 text-foreground">
    <div className="flex items-center gap-3"><img src={icons[7]} alt="" width={64} height={64} className="size-16 rounded-2xl bg-card object-contain" /><div><p className="text-xs font-bold uppercase tracking-widest text-home-amber-ink">Your work lights the rooftop</p><h3 className={`font-display text-2xl font-extrabold ${roof.complete ? "text-primary" : "text-foreground"}`}>EQUITY TOWER</h3></div></div>
    <p className="mt-3 text-sm">{roof.complete ? "Portfolio Manager reached. Your learning journey continues." : "Each final requirement lights a segment. The full sign lights when you earn Portfolio Manager."}</p>
    <ul aria-label="Rooftop requirements" className="mt-4 grid gap-2 sm:grid-cols-2">{roof.rows.map((r) => <li key={r.key} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${r.state === "done" ? "border-primary/30 bg-secondary" : "border-border bg-card"}`}><span className="shrink-0">{r.state === "done" ? <Check className="size-4 text-primary" aria-hidden /> : <Lock className="size-4 text-muted-foreground" aria-hidden />}</span><span>{r.label}<span className="block text-xs text-muted-foreground">{r.note}</span></span></li>)}</ul>
    {roof.complete ? <Button onClick={() => setTour(0)} className="mt-4 min-h-12">Replay my Tower journey<Sparkles aria-hidden /></Button> : null}
    {f && tour !== null ? <section aria-label="Your Tower journey" className="mt-4 rounded-2xl bg-card p-5 shadow-card">
      <div className="flex items-center gap-3"><img src={icons[f.id]} alt="" width={64} height={64} className="size-16 object-contain" /><div><p className="text-xs font-semibold text-primary">Your journey · {tour + 1} of 7</p><h4 className="font-display text-xl font-extrabold">{f.name}</h4></div></div>
      <p aria-live="polite" className="mt-4 break-words text-base leading-relaxed">{stories[tour]}</p>
      <div className="mt-5 flex flex-wrap gap-2"><Button variant="outline" disabled={tour === 0} onClick={() => setTour(Math.max(0, tour - 1))}><ArrowLeft aria-hidden />Previous</Button><Button onClick={() => setTour(tour === 6 ? null : tour + 1)}>{tour === 6 ? "Finish journey" : "Next"}<ArrowRight aria-hidden /></Button><Button variant="ghost" onClick={() => setTour(null)}>Skip</Button></div>
    </section> : null}
  </section>;
}
