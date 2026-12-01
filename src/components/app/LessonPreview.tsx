import { Landmark, Shield, BarChart3, Globe, Crosshair, PieChart, ShieldAlert, PiggyBank, Leaf, GraduationCap } from "lucide-react";
import { useState } from "react";
import { DemoLink as Link } from "./DemoLink";
import { ArrowRight, Award, CheckCircle2, BookOpen } from "lucide-react";
import { MODULES, type Module } from "@/lib/modules";
import { LESSONS, OUTLINES } from "@/lib/demo-lessons";
import { demoXp, missionComplete, recordScore } from "@/lib/demo-engine";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { BrandMark } from "./BrandMark";
import { SuperSimulator } from "./SuperSimulator";
import { ModuleKit } from "./ModuleKit";
import { INTERACTIVE_MODULES } from "@/lib/classroom-learning";

function ConceptVisual({ kind }: { kind: "exchange" | "core" | "radar" }) {
  if (kind === "exchange")
    return (
      <svg
        viewBox="0 0 260 90"
        role="img"
        aria-label="An investor exchanges money for shares with another investor"
        className="h-24 w-full text-primary"
      >
        <rect x="8" y="20" width="70" height="50" rx="5" fill="currentColor" opacity=".12" />
        <rect x="182" y="20" width="70" height="50" rx="5" fill="currentColor" opacity=".12" />
        <path
          d="M85 33H170l-8-6m8 6-8 6M175 60H90l8-6m-8 6 8 6"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        />
        <g fill="currentColor" fontSize="11" textAnchor="middle">
          <text x="43" y="48">
            Buyer
          </text>
          <text x="217" y="48">
            Seller
          </text>
          <text x="130" y="23">
            Money
          </text>
          <text x="130" y="80">
            Shares
          </text>
        </g>
      </svg>
    );
  if (kind === "core")
    return (
      <svg
        viewBox="0 0 260 90"
        role="img"
        aria-label="A fund connects to several different business sectors"
        className="h-24 w-full text-primary"
      >
        <path
          d="M130 45L35 20M130 45L35 70M130 45L225 20M130 45L225 70"
          stroke="currentColor"
          strokeWidth="2"
          opacity=".4"
        />
        <circle cx="130" cy="45" r="28" fill="currentColor" opacity=".15" />
        <g fill="currentColor" fontSize="11" textAnchor="middle">
          <text x="130" y="49">
            ETF core
          </text>
          <text x="35" y="17">
            Banks
          </text>
          <text x="35" y="85">
            Resources
          </text>
          <text x="225" y="17">
            Health
          </text>
          <text x="225" y="85">
            Industrials
          </text>
        </g>
      </svg>
    );
  return (
    <svg
      viewBox="0 0 260 90"
      role="img"
      aria-label="Price and relative volume define four quadrants, not a forecast"
      className="h-24 w-full text-primary"
    >
      <path d="M30 45H230M130 8V82" stroke="currentColor" opacity=".4" />
      <circle cx="190" cy="22" r="7" fill="currentColor" />
      <circle cx="77" cy="68" r="7" fill="currentColor" opacity=".4" />
      <g fill="currentColor" fontSize="10">
        <text x="145" y="78">
          Relative volume →
        </text>
        <text x="34" y="16">
          Price ↑
        </text>
      </g>
    </svg>
  );
}
export function LessonPreview({ module }: { module: Module }) {
  const { state, setState, ready } = useDemo();
  const lesson = LESSONS[module.n];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<number | null>(null);
  const complete = missionComplete(state, module.n);
  const destination = module.n === 1 ? "/watchlist" : "/portfolio";
  const score = state.scores[String(module.n)];
  function submit() {
    if (!lesson) return;
    const correct = lesson.questions.reduce(
      (sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0),
      0,
    );
    setResult(correct);
    setState((prev) => recordScore(prev, module.n, correct));
  }
  return (
    <div className="space-y-6">
      <DialogTitle className="pr-5 text-2xl leading-snug">
        {module.n}. {module.title}
      </DialogTitle>
      <DialogDescription>
        {lesson
          ? "Interactive classroom lesson · Pass with at least 2 of 3 correct · +100 demo XP once per module"
          : "Teaching kit · teacher guide, slides, activity, five-question assessment and answer key"}
      </DialogDescription>
      <div className="flex flex-wrap gap-2">
        {(lesson?.alignment ?? ["ACARA v9 · draft mapping", "QCAA syllabus · draft mapping"]).map(
          (tag) => (
            <span
              key={tag}
              className="rounded border bg-secondary px-2 py-1 text-xs text-secondary-foreground"
            >
              {tag}
            </span>
          ),
        )}
      </div>
      <section>
        <h3 className="mb-2 font-semibold">Curriculum outline</h3>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {(lesson?.outline ?? OUTLINES[module.n] ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
      <ModuleKit n={module.n} />
      {lesson ? (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            {lesson.concepts.map((c) => (
              <article key={c.title} className="rounded-lg border bg-card p-4">
                <ConceptVisual kind={c.visual} />
                <p className="mt-2 text-xs font-semibold text-primary">{c.example}</p>
                <h3 className="mt-1 font-bold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.detail}</p>
              </article>
            ))}
          </div>
          <section className="border-y py-5">
            <h3 className="text-xl font-bold">Mastery Check</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {score !== undefined && score >= 2
                ? "Passed · 100 demo XP already earned. Retry to strengthen your understanding."
                : "Choose one answer per question. Feedback appears after submission."}
            </p>
            <div className="mt-4 space-y-5">
              {lesson.questions.map((q, i) => (
                <fieldset key={q.prompt}>
                  <legend className="mb-2 text-sm font-semibold">
                    {i + 1}. {q.prompt}
                  </legend>
                  <div className="space-y-2">
                    {q.options.map((option, j) => (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm ${answers[i] === j ? "border-primary bg-secondary" : "bg-card"}`}
                      >
                        <input
                          type="radio"
                          name={`q-${module.n}-${i}`}
                          checked={answers[i] === j}
                          onChange={() => {
                            setAnswers((old) => ({ ...old, [i]: j }));
                            setResult(null);
                          }}
                          className="mt-1 accent-primary"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  {result !== null ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      <span
                        className={
                          answers[i] === q.answer
                            ? "font-semibold text-primary"
                            : "font-semibold text-destructive"
                        }
                      >
                        {answers[i] === q.answer
                          ? "Correct. "
                          : `Review: ${q.options[q.answer] ?? ""}. `}
                      </span>
                      {q.explanation}
                    </p>
                  ) : null}
                </fieldset>
              ))}
            </div>
            <Button
              className="mt-4"
              disabled={!ready || lesson.questions.some((_, i) => answers[i] === undefined)}
              onClick={submit}
            >
              <CheckCircle2 />
              Check answers
            </Button>
            {result !== null ? (
              <p role="status" className="mt-3 font-semibold">
                {result}/3 correct ·{" "}
                {result >= 2
                  ? "Passed! Your demo XP is updated."
                  : "Try again after reviewing the explanations."}
              </p>
            ) : null}
          </section>
        </>
      ) : null}
      {module.n === 8 ? <SuperSimulator /> : null}
      <section>
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-primary" />
          <h3 className="font-semibold">Coupled Simulator Mission</h3>
        </div>
        <p className="mt-2 text-sm">{module.mission}</p>
        <p className="my-2 text-sm font-semibold text-primary">
          {lesson
            ? complete
              ? "Complete · requirements met in your demo"
              : "In progress · complete the action in your demo"
            : "Outline preview · this assessed mission is not released"}
        </p>
        {lesson && module.n !== 8 && module.n !== 10 ? (
          <Button asChild variant="outline">
            <Link to={destination}>
              <ArrowRight />
              Go to {module.n === 1 ? "Watchlist" : "Portfolio"}
            </Link>
          </Button>
        ) : null}
        {lesson && complete ? (
          <div className="mt-4">
            <label htmlFor={`reflection-${module.n}`} className="text-sm font-semibold">
              Reflection: what evidence would change your explanation?
            </label>
            <Textarea
              id={`reflection-${module.n}`}
              className="mt-2"
              maxLength={1000}
              value={state.reflections[String(module.n)] ?? ""}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  reflections: { ...prev.reflections, [module.n]: e.target.value },
                }))
              }
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
export function CertificateBanner() {
  const { state } = useDemo();
  const assessed = INTERACTIVE_MODULES.filter((n) => state.scores[String(n)] !== undefined);
  const mastery = assessed.length
    ? Math.round(
        (assessed.reduce((sum, n) => sum + (state.scores[String(n)] ?? 0), 0) /
          (assessed.length * 3)) *
          100,
      )
    : 0;
  const passed = INTERACTIVE_MODULES.filter((n) => (state.scores[String(n)] ?? 0) >= 2).length;
  return (
    <section className="border-y bg-secondary px-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Equitylabz learning record</p>
          <h2 className="mt-1 text-xl font-bold">Equity & Market Literacy</h2>
          <p className="mt-2 text-sm">
            Mastery {mastery}% · {passed}/5 demo lessons passed · {demoXp(state)} demo XP
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Award />
              Preview certificate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
            <DialogTitle>Equitylabz sample digital certificate</DialogTitle>
            <DialogDescription>
              Demonstration only—not an issued credential. No university or bank endorsement.
            </DialogDescription>
            <div className="border-2 border-primary bg-card p-6 text-center sm:p-10">
              <div className="flex justify-center">
                <BrandMark size={120} />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase text-primary">Equitylabz</p>
              <h3 className="mt-3 text-3xl font-bold">Certificate of Learning</h3>
              <p className="mt-6 text-muted-foreground">Sample learner</p>
              <p className="mt-2 font-display text-2xl font-bold">Classroom Participant</p>
              <p className="mt-4 text-sm">Equity & Market Literacy · Interactive demonstration</p>
              <p className="mt-4 text-sm">
                {passed} of 5 demo lessons passed · Mastery {mastery}%
              </p>
              <p className="mt-8 border-t pt-4 text-xs font-bold text-gold-foreground">
                SAMPLE · NOT AN ISSUED CREDENTIAL
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              JCU partnership, partner bank, early-offer and youth bursary pathways: coming soon,
              subject to confirmation. No eligibility is asserted.
            </p>
          </DialogContent>
        </Dialog>
      </div>
      <Progress className="mt-4" value={(passed / 5) * 100} aria-label="Demo course completion" />
      <p className="mt-2 text-xs text-muted-foreground">
        Mastery uses best quiz attempts for assessed demo lessons only; it is not a ten-module
        credential score.
      </p>
    </section>
  );
}
const MODULE_ICONS = [Landmark, Shield, BarChart3, Globe, Crosshair, PieChart, ShieldAlert, PiggyBank, Leaf, GraduationCap];

function ModuleBadge({ n }: { n: number }) {
  const Icon = MODULE_ICONS[n - 1] ?? Landmark;
  return (
    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-tone-teal/40 bg-tone-emerald-soft text-tone-teal">
      <Icon className="size-5" strokeWidth={1.75} />
      <span className="absolute -bottom-1 -right-1 rounded-full bg-tone-teal px-1 text-[9px] font-bold text-primary-foreground tabular-nums">{String(n).padStart(2, "0")}</span>
    </span>
  );
}

export function ModuleList() {
  const { state } = useDemo();
  return (
    <ol className="space-y-3">
      {MODULES.map((m) => (
        <li key={m.n}>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="h-auto w-full justify-start gap-4 whitespace-normal bg-card p-4 text-left"
              >
                <ModuleBadge n={m.n} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{m.title}</span>
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {m.mission}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-sm border border-tone-teal/30 bg-tone-teal-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-teal">ACARA v9.0 · Yr 9–10 · draft mapping</span>
                    <span className="rounded-sm border border-tone-navy/20 bg-tone-navy-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-navy">QCAA Senior Business · draft mapping</span>
                  </span>
                  <span className="mt-2 block text-xs text-primary">
                    {LESSONS[m.n]
                      ? (state.scores[String(m.n)] ?? 0) >= 2
                        ? "Passed · revisit lesson"
                        : "Interactive lesson · start"
                      : "Teaching kit · start"}
                  </span>
                </span>
                <ArrowRight className="shrink-0" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto">
              <LessonPreview module={m} />
            </DialogContent>
          </Dialog>
        </li>
      ))}
    </ol>
  );
}
