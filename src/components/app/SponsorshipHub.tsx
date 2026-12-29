import { GraduationCap, Landmark, Check, Circle, CalendarDays, ShieldCheck } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { useDefense } from "@/hooks/use-defense";
import { pathwayProgress } from "@/lib/education-ecosystem";
import { JcuCredentialModal } from "./JcuCredentialModal";

export function SponsorshipHub() {
  const { state, guest } = useDemo();
  const defense = useDefense();
  const progress = pathwayProgress(state);
  const requirements = [
    { label: "At least 75% course mastery", value: `${progress.mastery.toFixed(1)}%`, met: progress.mastery >= 75 },
    { label: "All ten modules passed", value: `${progress.completed}/10`, met: progress.completed === 10 },
    { label: "Portfolio defense submitted", value: defense.saved ? "Submitted" : "Not yet", met: Boolean(defense.saved) },
  ];
  return <div className="space-y-7">
    {guest ? <p className="rounded-xl border bg-tone-violet-soft p-3 text-sm font-semibold">Concept preview — not open</p> : null}
    <div className="flex items-start gap-3 border-y bg-tone-sky-soft px-4 py-4"><ShieldCheck className="size-5 shrink-0 text-tone-sky" /><div><h2 className="font-bold">Educational grants & academic pathways</h2><p className="mt-1 text-sm text-muted-foreground">No financial product marketing</p></div></div>
    <div className="grid gap-5 lg:grid-cols-2">
      <article className="rounded-lg border bg-card p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><GraduationCap className="size-8 text-tone-violet" /><span className="rounded-sm bg-tone-violet-soft px-2 py-1 text-xs font-bold text-tone-violet">Proposed · not issued</span></div><h3 className="mt-4 text-xl font-bold">Proposed university partner</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Equity & Market Literacy micro-credential proposal. University recognition requires a confirmed partnership and approved assessment.</p><ul className="mt-5 divide-y">{requirements.map((r) => <li key={r.label} className="flex items-center gap-3 py-3 text-sm">{r.met ? <Check className="size-4 shrink-0 text-tone-emerald" /> : <Circle className="size-4 shrink-0 text-muted-foreground" />}<span className="min-w-0 flex-1">{r.label}</span><span className="shrink-0 font-semibold">{r.value}</span></li>)}</ul><div className="mt-4"><JcuCredentialModal requireDefense defenseSubmitted={Boolean(defense.saved)} /></div><p className="mt-4 border-t pt-4 text-xs leading-relaxed text-muted-foreground">Commerce, Economics & Data Science are proposed areas of study. Any proposed university partner pathway requires a confirmed agreement; completing this checklist does not grant eligibility.</p></article>
      <article className="rounded-lg border bg-card p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><Landmark className="size-8 text-tone-amber" /><span className="rounded-sm bg-tone-amber-soft px-2 py-1 text-xs font-bold text-tone-amber">Sponsor sought</span></div><h3 className="mt-4 text-xl font-bold">Regional Banking Partner</h3><p className="mt-2 text-sm text-muted-foreground">Proposed education sponsor. Funding, awards and application dates will be described only after an agreement is confirmed. No bank products, account sign-ups or promotional offers.</p></article>
    </div>
    <section className="border-t pt-5"><h3 className="flex items-center gap-2 text-xl font-bold"><CalendarDays className="size-5 text-tone-teal" />Proposed season</h3><ol className="mt-5 grid gap-4 md:grid-cols-3">{[{ term: "Terms 1–2", title: "Foundation onboarding", detail: "Ten learning modules, classroom practice and evidence journals.", tone: "text-tone-sky" }, { term: "Term 3", title: "Regional qualifying", detail: "Proposed school qualifiers across Queensland; consent checks required.", tone: "text-tone-teal" }, { term: "Term 4", title: "Defense & state awards", detail: "Portfolio defense, educator review and proposed finals; dates unconfirmed.", tone: "text-tone-violet" }].map((stage, i) => <li key={stage.term} className="border-t-2 pt-4"><p className={`text-xs font-bold ${stage.tone}`}>0{i + 1} · {stage.term}</p><h4 className="mt-2 font-bold">{stage.title}</h4><p className="mt-2 text-sm text-muted-foreground">{stage.detail}</p></li>)}</ol></section>
  </div>;
}