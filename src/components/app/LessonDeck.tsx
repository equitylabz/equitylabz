import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, CheckCircle2, ArrowRight, Sparkles, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LESSON_DECKS, DECK_ACTS, slideAct } from "@/lib/lesson-decks";
import { ACARA_V9, MODULE_KITS } from "@/lib/module-kits";
import { MODULES } from "@/lib/modules";
import { recordScore } from "@/lib/demo-engine";
import {
  ACTIVITY_XP,
  activityKey,
  recordActivity,
  recordThesisActivity,
  validateThesis,
  type ActivityType,
} from "@/lib/decks/learning-activities";
import { moduleCompleted, moduleTasks } from "@/lib/module-progress";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { DeckVisual } from "./DeckVisual";
import { Textarea } from "@/components/ui/textarea";
import { GuestLock } from "./GuestLock";
import { showcaseLocked } from "@/lib/guest-access";
export function LessonDeck({ n }: { n: number }) {
  const { state, setState, ready, setActiveModule, guest } = useDemo();
  const [slide, setSlide] = useState(0);
  const [checks, setChecks] = useState<Record<number, number>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<number | null>(null);
  const [selection, setSelection] = useState<[string, string, string]>(["", "", ""]);
  const [celebrate, setCelebrate] = useState(false);
  const [missionChecks, setMissionChecks] = useState<Record<number, boolean>>({});
  const reduced = useReducedMotion();
  const deck = LESSON_DECKS[n];
  const kit = MODULE_KITS[n];
  const module = MODULES.find((m) => m.n === n);
  useEffect(() => {
    setActiveModule(n);
  }, [n, setActiveModule]);
  useEffect(() => {
    if (!celebrate) return;
    const timer = setTimeout(() => setCelebrate(false), 1500);
    return () => clearTimeout(timer);
  }, [celebrate]);
  if (!deck || !kit || !module) return null;
  if (showcaseLocked(guest, "module", n)) return <GuestLock title={`Module ${module.position} locked`} />;
  const current = deck.slides[slide];
  if (!current) return null;
  const act = slideAct(slide);
  const thesis = current.thesis ? validateThesis(current.thesis, selection) : null;
  const tasks = moduleTasks(state, n);
  const completed = moduleCompleted(state, n);
  const slideTask = tasks.find((t) => t.slide === slide);
  const again = "It is ticked off in this module — you do not need to do it again.";
  function award(activity: ActivityType) {
    if (state.reflections[activityKey(n, activity)] !== "earned")
      toast.success(`${activity === "quick" ? "Quick check" : "Dilemma"} completed · ${ACTIVITY_XP} XP`, { description: again });
    setState((old) => recordActivity(old, n, activity));
  }
  function grade() {
    if (!deck) return;
    const correct = deck.mastery.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
    setResult(correct);
    setState((old) => recordScore(old, n, correct));
    if (correct >= 2 && !completed && module)
      toast.success(`Module ${module.position} completed · quiz passed`, {
        description: "It is now marked completed — you do not need to do it again.",
      });
    if (correct / 3 >= 0.75 && !reduced) setCelebrate(true);
  }
  const reward = (activity: ActivityType) =>
    state.reflections[activityKey(n, activity)] === "earned"
      ? `${ACTIVITY_XP} XP earned · once only`
      : `${ACTIVITY_XP} XP for a correct, reasoned response`;
  return (
    <div
      className="space-y-4"
      tabIndex={0}
      aria-label={`Module ${module.position} lesson deck`}
      onKeyDown={(e) => {
        const target = e.target;
        if (
          target instanceof HTMLElement &&
          (target.matches("input,textarea,select,button,summary") || target.isContentEditable)
        )
          return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          setSlide((s) => Math.min(14, s + 1));
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setSlide((s) => Math.max(0, s - 1));
        }
      }}
    >
      {completed ? (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-tone-emerald/30 bg-tone-emerald-soft px-4 py-3 text-sm font-semibold text-tone-emerald">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>Module {module.position} completed · quiz passed. You do not need to do it again — you can still revisit the slides.</span>
        </p>
      ) : null}
      <section aria-label="Module tasks" className="rounded-xl border bg-card p-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Module {module.position} tasks · {tasks.filter((t) => t.done).length} of {tasks.length} completed
        </p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tasks.map((t) => (
            <li key={t.key}>
              <button
                type="button"
                onClick={() => setSlide(t.slide)}
                aria-current={t.slide === slide ? "step" : undefined}
                className={`grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-xl border-2 px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${t.done ? "border-tone-emerald/40 bg-tone-emerald-soft" : "border-border bg-muted/45"} ${t.slide === slide ? "ring-2 ring-ring" : ""}`}
              >
                {t.done ? <CheckCircle2 className="size-5 text-tone-emerald" aria-hidden /> : <Circle className="size-5 text-muted-foreground" aria-hidden />}
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{t.label}</span>
                  <span className={`block text-xs font-semibold ${t.done ? "text-tone-emerald" : "text-muted-foreground"}`}>
                    {t.done ? "Completed" : `To do · ${t.xp} XP · slide ${t.slide + 1}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid grid-cols-15 gap-1.5" role="group" aria-label="Lesson slide progress">
        {deck.slides.map((s, i) => (
          <Button
            key={i}
            variant="ghost"
            className={`h-2 min-w-0 rounded-sm p-0 deck-act-${slideAct(i)} ${i <= slide ? "bg-deck-accent hover:bg-deck-accent" : "bg-muted hover:bg-secondary"}`}
            title={`Slide ${i + 1}: ${s.title}`}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === slide ? "step" : undefined}
            onClick={() => setSlide(i)}
          />
        ))}
      </div>
      <div
        className={`deck-act-${act} flex flex-wrap items-center justify-between gap-2 rounded-xl bg-deck-soft px-3 py-2 text-xs`}
      >
        <p className="font-bold text-deck-ink">{DECK_ACTS[act]}</p>
        <p className="font-mono tabular-nums text-muted-foreground">
          {slide + 1} / 15 ·{" "}
          {deck.full ? `Complete Phase ${module.phase + 1} deck` : "Expansion draft"}
        </p>
      </div>
      {slide === 0 ? (
        <div className="flex flex-wrap gap-1">
          {kit.acara.map((code) => (
            <span
              key={code}
              title={ACARA_V9[code]}
              className="rounded-md bg-tone-violet-soft px-2 py-1 text-[10px] text-tone-violet"
            >
              {code} · draft
            </span>
          ))}
          <span className="rounded-md bg-tone-sky-soft px-2 py-1 text-[10px] text-tone-sky">
            QCAA · draft mapping
          </span>
          <p className="w-full text-[10px] text-muted-foreground">
            Year 11–12 extension · ACARA Years 9–10 foundation links; senior mapping pending
            educator review.
          </p>
        </div>
      ) : null}
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={slide}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? {} : { opacity: 0, y: -6 }}
          transition={{ duration: reduced ? 0 : 0.16 }}
          className={`deck-act-${act} relative min-h-80 overflow-hidden rounded-2xl border border-deck-accent/25 bg-deck-soft/40 p-4 sm:p-6`}
          aria-live="polite"
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="h-1 w-10 rounded-full bg-deck-accent" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-deck-ink">
              Act {act + 1} · Module {String(module.position).padStart(2, "0")}
            </span>
          </div>
          {slideTask?.done ? (
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-tone-emerald-soft px-3 py-1 text-xs font-bold text-tone-emerald">
              <CheckCircle2 className="size-4" aria-hidden /> {slideTask.label} completed — no need to do it again
            </p>
          ) : null}
          <h4 className="text-2xl font-bold leading-snug">{current.title}</h4>
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
            {current.points.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <DeckVisual slide={current} />
          {current.question ? (
            <fieldset className="mt-5">
              <legend className="mb-3 text-sm font-semibold">{current.question.prompt}</legend>
              <div className="grid gap-2">
                {current.question.options.map((opt, j) => (
                  <Button
                    key={opt}
                    disabled={!ready}
                    variant={checks[slide] === j ? "secondary" : "outline"}
                    className="h-auto min-h-12 justify-start rounded-xl bg-card p-3 text-left whitespace-normal"
                    aria-pressed={checks[slide] === j}
                    onClick={() => {
                      setChecks((old) => ({ ...old, [slide]: j }));
                      if (j === current.question?.answer && deck.full)
                        award(slide === 6 ? "quick" : "dilemma");
                    }}
                  >
                    <span className="mr-1 font-mono text-deck-ink">
                      {String.fromCharCode(65 + j)}.
                    </span>
                    {opt}
                  </Button>
                ))}
              </div>
              {checks[slide] !== undefined ? (
                <div
                  role="status"
                  className={`mt-3 rounded-xl border p-3 text-sm ${checks[slide] === current.question.answer ? "border-tone-emerald/30 bg-tone-emerald-soft text-tone-emerald" : "border-tone-amber/30 bg-tone-amber-soft text-tone-amber"}`}
                >
                  <strong>
                    {checks[slide] === current.question.answer
                      ? "Correct. "
                      : "Review the reasoning. "}
                  </strong>
                  {current.question.explanation}
                  {deck.full ? (
                    <p className="mt-2 font-mono text-xs">
                      {reward(slide === 6 ? "quick" : "dilemma")}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </fieldset>
          ) : null}
          {current.thesis && thesis ? (
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {[current.thesis.assets, current.thesis.postures, current.thesis.roles].map(
                  (chips, column) => (
                    <fieldset key={column} className="min-w-0 rounded-xl border bg-card p-3">
                      <legend className="px-1 text-xs font-bold text-deck-ink">
                        {
                          ["Asset & universe", "Radar posture · hypothetical", "Portfolio role"][
                            column
                          ]
                        }
                      </legend>
                      <div className="space-y-2">
                        {chips.map((chip) => (
                          <Button
                            key={chip}
                            variant={selection[column] === chip ? "secondary" : "outline"}
                            className="h-auto w-full justify-start rounded-lg px-2 py-3 text-left text-xs whitespace-normal"
                            aria-pressed={selection[column] === chip}
                            onClick={() =>
                              setSelection((old) => {
                                const next: [string, string, string] = [...old];
                                if (column === 0 || column === 1 || column === 2)
                                  next[column] = chip;
                                return next;
                              })
                            }
                          >
                            {chip}
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  ),
                )}
              </div>
              <div className="rounded-xl border bg-card p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-deck-ink">
                  Live thesis preview
                </p>
                <p role="status" className="mt-2 text-sm leading-relaxed">
                  {thesis.text}
                </p>
                <p
                  className={`mt-3 text-xs font-semibold ${thesis.valid ? "text-tone-emerald" : "text-tone-amber"}`}
                >
                  {!thesis.complete
                    ? "Select all three parts."
                    : thesis.valid
                      ? "Rubric met: appropriate asset, risk-aware role and review plan."
                      : "Review the asset–role match and remove guarantees or all-in concentration."}
                </p>
              </div>
              <Button
                disabled={
                  !ready ||
                  !thesis.valid ||
                  state.reflections[activityKey(n, "thesis")] === "earned"
                }
                onClick={() => {
                  if (current.thesis) toast.success(`Guided thesis completed · ${ACTIVITY_XP} XP`, { description: again });
                  if (current.thesis)
                    setState((old) => recordThesisActivity(old, n, current.thesis!, selection));
                }}
              >
                <CheckCircle2 />
                {state.reflections[activityKey(n, "thesis")] === "earned"
                  ? `Thesis activity complete · ${ACTIVITY_XP} XP earned`
                  : `Save validated thesis · ${ACTIVITY_XP} XP`}
              </Button>
              {state.reflections[`guided-thesis:v2:${n}`] ? (
                <p className="rounded-xl border bg-card p-3 text-xs text-muted-foreground">
                  <strong>Saved thesis: </strong>
                  {state.reflections[`guided-thesis:v2:${n}`]}
                </p>
              ) : null}
            </div>
          ) : null}
          {current.kind === "mastery" ? (
            <div className="mt-5 space-y-5">
              {deck.mastery.map((q, i) => (
                <fieldset key={q.prompt}>
                  <legend className="mb-2 text-sm font-semibold">
                    {i + 1}. {q.prompt}
                  </legend>
                  <div className="grid gap-2">
                    {q.options.map((opt, j) => (
                      <label
                        key={opt}
                        className="flex items-start gap-2 rounded-xl border bg-card p-3 text-sm"
                      >
                        <input
                          type="radio"
                          name={`deck-${n}-${i}`}
                          checked={answers[i] === j}
                          className="mt-1 accent-primary"
                          onChange={() => {
                            setAnswers((old) => ({ ...old, [i]: j }));
                            setResult(null);
                          }}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  {result !== null ? (
                    <p className="mt-2 text-sm">
                      <strong>{answers[i] === q.answer ? "Correct. " : "Review. "}</strong>
                      {q.explanation}
                    </p>
                  ) : null}
                </fieldset>
              ))}
              <Button
                disabled={!ready || deck.mastery.some((_, i) => answers[i] === undefined)}
                onClick={grade}
              >
                <CheckCircle2 />
                Mark mastery check
              </Button>
              {result !== null ? (
                <p role="status" className="font-semibold">
                  {result}/3 ·{" "}
                  {result >= 2 ? "Passed · best score saved · 100 XP once" : "Review and retry"}
                </p>
              ) : null}
              {celebrate ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-3"
                  aria-hidden
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <motion.span
                      key={i}
                      initial={{ y: 0, rotate: 0 }}
                      animate={
                        reduced
                          ? {}
                          : {
                              y: [0, 50 + i * 8, 180],
                              x: (i - 5.5) * 12,
                              rotate: i * 40,
                              opacity: [1, 1, 0],
                            }
                      }
                      transition={{ duration: 1.5 }}
                      className={i % 2 ? "text-tone-emerald" : "text-tone-amber"}
                    >
                      <Sparkles className="size-4" />
                    </motion.span>
                  ))}
                </motion.div>
              ) : null}
            </div>
          ) : null}
          {current.kind === "mission" ? (
            <div className="mt-5 space-y-4">
              <ol className="space-y-3">
                {current.mission?.steps.map((step, i) => (
                  <li key={step} className="rounded-xl border bg-card p-3 text-sm">
                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={missionChecks[i] ?? false}
                        onChange={(e) =>
                          setMissionChecks((old) => ({ ...old, [i]: e.target.checked }))
                        }
                        className="mt-1 accent-primary"
                      />
                      <span>
                        <span className="mr-2 font-mono font-bold text-deck-ink">0{i + 1}</span>
                        {step}
                      </span>
                    </label>
                  </li>
                ))}
              </ol>
              <p className="text-[10px] text-muted-foreground">
                Self-check only · not verified completion or extra XP.
              </p>
              {n === 8 ? (
                <a href="#super-simulator" className="text-sm font-semibold text-primary">
                  Open the super simulator below ↓
                </a>
              ) : (
                <Button asChild>
                  <DemoLink to={current.mission?.to ?? "/portfolio"}>
                    <ArrowRight />
                    Open{" "}
                    {current.mission?.to === "/radar"
                      ? "ASX Radar"
                      : current.mission?.to === "/competition"
                        ? "Competition"
                        : current.mission?.to === "/watchlist"
                          ? "Watchlist"
                          : "Portfolio"}
                  </DemoLink>
                </Button>
              )}
            </div>
          ) : null}
          {(current.kind === "reflect" && !current.thesis) || current.kind === "mission" ? (
            <div className="mt-5">
              <label className="block text-sm font-semibold" htmlFor={`deck-note-${n}`}>
                Learning reflection: what evidence or uncertainty did you find?
              </label>
              <Textarea
                id={`deck-note-${n}`}
                maxLength={1000}
                value={state.reflections[String(n)] ?? ""}
                onChange={(e) =>
                  setState((old) => ({
                    ...old,
                    reflections: { ...old.reflections, [n]: e.target.value },
                  }))
                }
                className="mt-2 bg-card"
              />
            </div>
          ) : null}
        </motion.section>
      </AnimatePresence>
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={slide === 0}
          onClick={() => setSlide((s) => s - 1)}
        >
          <ChevronLeft />
          Previous
        </Button>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {slide + 1} / 15
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={slide === 14}
          onClick={() => setSlide((s) => s + 1)}
        >
          Next
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
