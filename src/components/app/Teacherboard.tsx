import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { makeClassCode } from "@/lib/class-code";
import { readClassOverview, readStudentPortfolio } from "@/lib/teacherboard.functions";
import { ETF_TARGET_PERCENT, headline, nudgeReason, sortStudents, type StudentProgress, type StudentSort, type TeacherboardTab } from "@/lib/teacherboard";
import { TEACHERBOARD_ICONS, type TeacherboardIcon } from "@/lib/teacherboard-icons";
import { ManagedRoster, StudentAccountForm } from "./StudentAccounts";
import { AccountDefenseReview } from "./PortfolioDefenseReview";
import { ModuleKit } from "./ModuleKit";
import { StudentScoreCard, downloadCsv } from "./StudentScoreCard";
import { StructuredRubric } from "./StructuredRubric";
import { evidenceCsv, scoreCard } from "@/lib/student-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export const myClassesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-classes", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("classes").select("id, name, code, year_band").eq("teacher_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

const TABS: { id: TeacherboardTab; label: string; hint: string }[] = [
  { id: "class", label: "Class", hint: "Progress" },
  { id: "students", label: "Students", hint: "Accounts" },
  { id: "portfolios", label: "Portfolios", hint: "Holdings & defenses" },
  { id: "lessons", label: "Lessons", hint: "Kits & results" },
];
const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
const yearBand = (band: string) => (band === "Y9-10" ? "Year 9–10" : "Year 11–12");

function Illustration({ name, className, priority = false }: { name: TeacherboardIcon; className: string; priority?: boolean }) {
  return <img src={TEACHERBOARD_ICONS[name]} alt="" width={400} height={400} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} className={`shrink-0 rounded-3xl object-contain ${className}`} />;
}
function Section({ icon, title, description, children }: { icon: TeacherboardIcon; title: string; description: string; children: ReactNode }) {
  return (
    <section className="space-y-6 rounded-3xl border bg-card p-5 shadow-card sm:p-7">
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-5">
        <span className="grid size-20 place-items-center overflow-hidden rounded-3xl border bg-background sm:size-24"><Illustration name={icon} className="size-20 sm:size-24" /></span>
        <div className="min-w-0"><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p></div>
      </header>
      {children}
    </section>
  );
}
const Loading = ({ label }: { label: string }) => <p role="status" className="rounded-xl bg-secondary p-4 text-sm">{label}</p>;

export function Teacherboard({ tab, chosenClass }: { tab: TeacherboardTab; chosenClass: string | undefined }) {
  const account = useAccount();
  const navigate = useNavigate({ from: "/teacherboard" });
  const { data: classes } = useSuspenseQuery(myClassesQuery(account.userId));
  const current = classes.find((c) => c.id === chosenClass) ?? classes[0];
  const read = useServerFn(readClassOverview);
  const overview = useQuery({ queryKey: ["class-overview", current?.id], queryFn: () => read({ data: { classId: current?.id ?? "" } }), enabled: !!current });
  const [inspected, setInspected] = useState<string | null>(null);
  const students = overview.data?.students ?? [];
  const numbers = headline(students, overview.data?.toReview ?? 0, new Date());
  const tiles: { label: string; value: string; tone: string }[] = [
    { label: "Students", value: String(numbers.students), tone: "bg-tone-sky-soft text-tone-sky" },
    { label: "Average XP", value: numbers.averageXp.toLocaleString("en-AU"), tone: "bg-tone-emerald-soft text-tone-emerald" },
    { label: "Need a nudge", value: String(numbers.nudges), tone: "bg-tone-amber-soft text-tone-amber" },
    { label: "Defenses to review", value: String(numbers.toReview), tone: "bg-tone-violet-soft text-tone-violet" },
  ];
  const body = !current ? null : overview.isPending ? <Loading label="Loading your class…" /> : overview.isError ? (
    <div role="alert" className="space-y-3 rounded-xl bg-secondary p-4 text-sm"><p>Your class could not be loaded.</p><Button variant="outline" onClick={() => void overview.refetch()}>Try again</Button></div>
  ) : null;

  return (
    <div className="space-y-6">
      <header className="grid gap-5 rounded-3xl border bg-card p-5 shadow-card sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-5">
          <Illustration name="class" priority className="size-20 sm:size-28" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-tone-violet">For teachers</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Teacherboard</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">See how each student is going, manage their accounts, review their thinking and plan your lessons.</p>
          </div>
        </div>
        {current ? (
          <div className="space-y-1.5 lg:w-64">
            <Label htmlFor="teacher-class">Class</Label>
            <Select value={current.id} onValueChange={(id) => void navigate({ to: ".", search: (prev) => ({ ...prev, class: id }) })}>
              <SelectTrigger id="teacher-class"><SelectValue /></SelectTrigger>
              <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{yearBand(current.year_band)} · Code <span className="font-mono font-bold tracking-widest text-foreground">{current.code}</span></p>
          </div>
        ) : null}
      </header>

      {current ? (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => <div key={t.label} className={`rounded-2xl p-4 sm:p-5 ${t.tone}`}><dt className="text-xs font-semibold uppercase tracking-wide">{t.label}</dt><dd className="mt-1 text-3xl font-extrabold tabular-nums text-foreground">{overview.data ? t.value : "–"}</dd></div>)}
        </dl>
      ) : null}

      <nav aria-label="Teacherboard sections" className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        {TABS.map((t) => (
          <Link key={t.id} to="/teacherboard" search={(prev) => ({ ...prev, tab: t.id })} aria-current={tab === t.id ? "page" : undefined}
            className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-3 transition-colors ${tab === t.id ? "border-primary bg-primary/10 shadow-card" : "bg-card hover:bg-secondary"}`}>
            <Illustration name={t.id} className="size-12" />
            <span className="min-w-0"><span className="block truncate font-bold">{t.label}</span><span className="block truncate text-xs text-muted-foreground">{t.hint}</span></span>
          </Link>
        ))}
      </nav>

      {tab === "students" ? <StudentsTab classes={classes} current={current} /> : !current ? (
        <Section icon="class" title="Start with a class" description="Create your first class, then add your students.">
          <Button asChild><Link to="/teacherboard" search={{ tab: "students" }}>Create a class</Link></Button>
        </Section>
      ) : tab === "class" ? (
        <Section icon="class" title="Class progress" description="Where each student is in the Equity Tower. Tap a student to open their score card, portfolio and reasoning.">
          {body ?? <ProgressList students={students} onOpen={setInspected} classInfo={current} />}
        </Section>
      ) : tab === "portfolios" ? (
        <>
          <Section icon="portfolios" title="Portfolios" description={`Each practice portfolio at its last recorded close, against the ${ETF_TARGET_PERCENT}% ETF target. Listed by handle, never ranked by return.`}>
            {body ?? <PortfolioList students={students} onOpen={setInspected} />}
          </Section>
          <section className="rounded-3xl border bg-card p-5 shadow-card sm:p-7 [&>section]:border-t-0 [&>section]:pt-0"><AccountDefenseReview /></section>
        </>
      ) : (
        <Section icon="lessons" title="Lessons" description="The ten modules in course order, how the class is going on each, and the teaching kit for every lesson.">
          {body ?? <LessonList lessons={overview.data?.lessons ?? []} total={students.length} />}
        </Section>
      )}

      <Dialog open={inspected !== null} onOpenChange={(open) => { if (!open) setInspected(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
          {inspected && current ? <StudentDetail key={inspected} classInfo={current} studentId={inspected} progress={students.find((s) => s.id === inspected)} classmates={students} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProgressList({ students, onOpen, classInfo }: { students: StudentProgress[]; onOpen: (id: string) => void; classInfo: { name: string; code: string } }) {
  const [sort, setSort] = useState<StudentSort>("handle");
  const now = new Date();
  if (!students.length) return <p className="rounded-xl bg-secondary p-4 text-sm">No students in this class yet. Add them in the Students section.</p>;
  const sorts: [StudentSort, string][] = [["handle", "Name"], ["floor", "Floor"], ["xp", "XP"], ["active", "Quiet longest"]];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort students">
        <span className="text-sm text-muted-foreground">Sort by</span>
        {sorts.map(([id, label]) => <Button key={id} size="sm" variant={sort === id ? "default" : "outline"} aria-pressed={sort === id} onClick={() => setSort(id)}>{label}</Button>)}
        <Button size="sm" variant="outline" className="sm:ml-auto" onClick={() => downloadCsv(`Equitylabz-evidence-${classInfo.code}.csv`, evidenceCsv(classInfo, sortStudents(students, "handle").map((s) => scoreCard(s, students)), new Date().toISOString().slice(0, 10)))}><Download />Class evidence (CSV)</Button>
      </div>
      <ul className="space-y-3">
        {sortStudents(students, sort).map((s) => {
          const nudge = nudgeReason(s, now);
          return (
            <li key={s.id}>
              <button type="button" onClick={() => onOpen(s.id)} className="grid w-full gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:bg-secondary sm:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] sm:items-center">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold">{s.handle}</span>
                  {nudge ? <span className="mt-1 inline-block rounded-full bg-tone-amber-soft px-2.5 py-0.5 text-xs font-semibold text-tone-amber">Needs a nudge · {nudge}</span>
                    : <span className="mt-1 inline-block rounded-full bg-tone-emerald-soft px-2.5 py-0.5 text-xs font-semibold text-tone-emerald">On track</span>}
                </span>
                <Fact label="Tower floor" value={`${s.floor} · ${s.floorName}`} />
                <Fact label="XP · Modules" value={`${s.xp.toLocaleString("en-AU")} XP · ${s.modulesPassed} of 10`} />
                <Fact label="Last activity" value={s.lastActive ? day(s.lastActive) : "None yet"} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">Tap a student to open their score card. Last activity is the latest lesson, task, reason, review or defense the student saved. The evidence file lists handles, not names; proposed partner recognition is unconfirmed.</p>
    </div>
  );
}
const Fact = ({ label, value }: { label: string; value: string }) => (
  <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span><span className="block font-semibold tabular-nums">{value}</span></span>
);

function PortfolioList({ students, onOpen }: { students: StudentProgress[]; onOpen: (id: string) => void }) {
  if (!students.length) return <p className="rounded-xl bg-secondary p-4 text-sm">No students in this class yet.</p>;
  return (
    <ul className="space-y-3">
      {sortStudents(students, "handle").map((s) => (
        <li key={s.id}>
          <button type="button" onClick={() => onOpen(s.id)} className="grid w-full gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:bg-secondary sm:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] sm:items-center">
            <span className="min-w-0"><span className="block truncate text-lg font-bold">{s.handle}</span><span className="text-xs text-muted-foreground">{s.portfolio ? `Close of ${day(s.portfolio.closeDate)}` : "No recorded close yet"}</span></span>
            {s.portfolio ? <>
              <Fact label="Portfolio value" value={aud.format(s.portfolio.value)} />
              <Fact label="Cash · Holdings" value={`${aud.format(s.portfolio.cash)} · ${s.portfolio.holdings}`} />
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">ETF share</span>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums ${s.portfolio.etfPercent >= ETF_TARGET_PERCENT ? "bg-tone-emerald-soft text-tone-emerald" : "bg-tone-amber-soft text-tone-amber"}`}>{s.portfolio.etfPercent.toFixed(0)}% of {ETF_TARGET_PERCENT}%</span></span>
            </> : <span className="text-sm text-muted-foreground sm:col-span-3">Values appear after the student's first nightly close.</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

function StudentDetail({ classInfo, studentId, progress, classmates }: { classInfo: { id: string; name: string; code: string }; studentId: string; progress: StudentProgress | undefined; classmates: StudentProgress[] }) {
  const classId = classInfo.id;
  const read = useServerFn(readStudentPortfolio);
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["student-portfolio", classId, studentId], queryFn: () => read({ data: { classId, studentId } }) });
  const heading = "text-sm font-bold uppercase tracking-wide text-tone-violet";
  return (
    <div className="space-y-6">
      <div className={progress ? "sr-only" : ""}><DialogTitle className="text-2xl font-extrabold">{progress?.handle ?? data?.handle ?? "Student"}</DialogTitle>
        <DialogDescription>{progress ? `Floor ${progress.floor} · ${progress.floorName} · ${progress.xp.toLocaleString("en-AU")} XP · ${progress.modulesPassed} of 10 modules` : "Practice portfolio"} · Read-only</DialogDescription></div>
      {progress ? <StudentScoreCard card={scoreCard(progress, classmates)} classInfo={classInfo} /> : null}
      {isPending ? <Loading label="Loading this student's work…" /> : isError || !data ? <div role="alert" className="space-y-3 text-sm"><p>This student's work could not be loaded.</p><Button variant="outline" onClick={() => void refetch()}>Try again</Button></div> : <>
        <section className="space-y-3"><h3 className={heading}>Holdings</h3>
          <p className="text-sm text-muted-foreground">{data.close ? `Valued at the close of ${day(data.close.date)}: ${aud.format(data.close.value)} in total, ${aud.format(data.close.cash)} cash, ${data.close.etfPercent.toFixed(0)}% in ETFs (target ${ETF_TARGET_PERCENT}%).` : `No recorded close yet. Cash ${aud.format(data.cash)}.`}</p>
          {data.holdings.length ? <ul className="divide-y rounded-xl border px-3">{data.holdings.map((h) => (
            <li key={h.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-sm">
              <span className="min-w-0"><span className="font-bold">{h.code}</span>{h.etf ? <span className="ml-2 rounded-full bg-tone-teal-soft px-2 py-0.5 text-xs font-semibold text-tone-teal">ETF</span> : null}<span className="block truncate text-muted-foreground">{h.name} · {h.shares} units</span></span>
              <span className="text-right tabular-nums">{h.value === null ? "Not priced at that close" : <>{aud.format(h.value)}<span className="block text-xs text-muted-foreground">{h.weight?.toFixed(0)}% of portfolio</span></>}</span>
            </li>))}</ul> : <p className="text-sm text-muted-foreground">No holdings yet.</p>}
        </section>
        <section className="space-y-3"><h3 className={heading}>Trades and reasons</h3>
          {data.trades.length ? <ul className="space-y-3">{data.trades.map((t) => (
            <li key={t.id} className="rounded-xl border p-3 text-sm"><p className="font-bold">{t.side === "buy" ? "Bought" : "Sold"} {t.quantity} {t.code}{t.price === null ? "" : ` at $${t.price.toFixed(2)}`}</p>
              <p className="mt-1 whitespace-pre-wrap break-words">{t.thesis.trim() || "No reason written."}</p>
              {t.review ? <p className="mt-2 border-l-2 border-tone-teal pl-2 text-muted-foreground">Later review: {t.review}</p> : null}</li>))}</ul> : <p className="text-sm text-muted-foreground">No filled trades yet.</p>}
        </section>
        <section className="space-y-3"><h3 className={heading}>Watchlist reasons</h3>
          {data.reasons.length ? <ul className="space-y-2">{data.reasons.map((r) => <li key={r.ticker} className="text-sm"><span className="font-bold">{r.ticker}</span> — <span className="break-words">{r.reason}</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No reasons saved yet.</p>}
        </section>
        <section className="space-y-3"><h3 className={heading}>Weekly reviews</h3>
          {data.reviews.length ? <ul className="space-y-3">{data.reviews.map((r) => <li key={r.week_start} className="rounded-xl border p-3 text-sm"><p className="font-bold">Week of {day(r.week_start)}</p><p className="mt-1 whitespace-pre-wrap break-words">{r.review}</p><p className="mt-2 text-muted-foreground">Thesis update: {r.thesis_update}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">No weekly reviews yet.</p>}
        </section>
      </>}
      {progress || data ? <StructuredRubric className={classInfo.name} handle={progress?.handle ?? data?.handle ?? "Student"} /> : null}
    </div>
  );
}

function LessonList({ lessons, total }: { lessons: { n: number; position: number; title: string; passed: number; quick: number; dilemma: number; thesis: number }[]; total: number }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="space-y-3">
      {lessons.map((m) => (
        <li key={m.n} className="rounded-2xl border bg-background p-4">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-tone-teal">Module {m.position}</p>
              <p className="text-lg font-bold">{m.title}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                <span className={`rounded-full px-2.5 py-1 ${total > 0 && m.passed === total ? "bg-tone-emerald-soft text-tone-emerald" : "bg-tone-sky-soft text-tone-sky"}`}>Passed · {m.passed} of {total}</span>
                <span className="rounded-full bg-secondary px-2.5 py-1">Quick check · {m.quick}</span>
                <span className="rounded-full bg-secondary px-2.5 py-1">Dilemma · {m.dilemma}</span>
                <span className="rounded-full bg-secondary px-2.5 py-1">Guided thesis · {m.thesis}</span>
              </div>
            </div>
            <Button variant={open === m.n ? "default" : "outline"} aria-expanded={open === m.n} onClick={() => setOpen(open === m.n ? null : m.n)}>{open === m.n ? "Close teaching kit" : "Open teaching kit"}</Button>
          </div>
          {open === m.n ? <div className="mt-4"><ModuleKit n={m.n} /></div> : null}
        </li>
      ))}
    </ul>
  );
}

function StudentsTab({ classes, current }: { classes: { id: string; name: string; code: string; year_band: string }[]; current: { id: string; name: string } | undefined }) {
  const account = useAccount();
  const queryClient = useQueryClient();
  const [band, setBand] = useState("Y11-12");
  const create = useMutation({
    mutationFn: async (name: string) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const { error } = await supabase.from("classes").insert({ name, code: makeClassCode(), year_band: band, teacher_id: account.userId });
        if (!error) return;
        if (error.code !== "23505") throw error;
      }
      throw new Error("Couldn't create a unique code. Please try again.");
    },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["my-classes", account.userId] }); toast.success("Class created"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't create class"),
  });
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    if (name) create.mutate(name, { onSuccess: () => form.reset() });
  }
  return (
    <Section icon="students" title="Students and classes" description="Create classes, add students with a temporary password, and look after their accounts.">
      <div className="space-y-4 rounded-2xl border bg-background p-5">
        <h3 className="text-lg font-bold">Your classes</h3>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
          <div className="space-y-1.5"><Label htmlFor="class-name">New class name</Label><Input id="class-name" name="name" placeholder="11 Economics – Period 3" required maxLength={60} /></div>
          <div className="flex w-fit rounded-lg border p-1" role="radiogroup" aria-label="Year band">
            {["Y9-10", "Y11-12"].map((b) => <Button key={b} variant="ghost" type="button" role="radio" aria-checked={band === b} onClick={() => setBand(b)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${band === b ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{yearBand(b)}</Button>)}
          </div>
          <Button type="submit" disabled={create.isPending}>Create class</Button>
        </form>
        <ul className="divide-y">
          {classes.length === 0 ? <li className="py-3 text-sm text-muted-foreground">No classes yet.</li> : null}
          {classes.map((c) => (
            <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0"><p className="truncate font-semibold">{c.name}{c.id === current?.id ? <span className="ml-2 rounded-full bg-tone-violet-soft px-2 py-0.5 text-xs font-semibold text-tone-violet">Selected</span> : null}</p><p className="text-xs text-muted-foreground">{yearBand(c.year_band)}</p></div>
              <span className="rounded-lg bg-secondary px-3 py-1 font-mono text-lg font-bold tracking-widest text-secondary-foreground">{c.code}</span>
            </li>
          ))}
        </ul>
      </div>
      {current ? <>
        <StudentAccountForm key={current.id} classId={current.id} />
        <Suspense fallback={<Loading label="Loading the roster…" />}><ManagedRoster key={`${current.id}-roster`} classId={current.id} classes={classes} /></Suspense>
      </> : null}
    </Section>
  );
}
