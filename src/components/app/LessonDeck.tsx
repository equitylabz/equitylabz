import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MessageCircleQuestion,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LESSON_DECKS, DECK_ACTS, slideAct } from "@/lib/lesson-decks";
import { ACARA_V9, MODULE_KITS } from "@/lib/module-kits";
import { MODULES } from "@/lib/modules";
import { recordScore, missionComplete } from "@/lib/demo-engine";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { Textarea } from "@/components/ui/textarea";

function DeckDiagram({ kind }: { kind: string }) {
  const labels =
    kind === "exchange"
      ? ["New issue", "Company", "Existing trade", "Seller"]
      : kind === "risk"
        ? ["Evidence", "Uncertainty", "Virtual decision", "Review"]
        : ["Company", "Part-owner", "Business outcomes", "Risk & reward"];
  return (
    <svg
      viewBox="0 0 500 110"
      className="mt-5 h-24 w-full text-tone-teal"
      role="img"
      aria-label={labels.join(" → ")}
    >
      <g fill="currentColor" fontSize="13" textAnchor="middle">
        {labels.map((label, i) => (
          <g key={label}>
            <rect
              x={i * 125 + 3}
              y="26"
              width="112"
              height="58"
              rx="6"
              fill="currentColor"
              opacity=".1"
            />
            <text x={i * 125 + 59} y="59">
              {label}
            </text>
            {i < 3 ? (
              <path d={`M${i * 125 + 116} 54h8m-4-4 4 4-4 4`} stroke="currentColor" fill="none" />
            ) : null}
          </g>
        ))}
      </g>
    </svg>
  );
}
export function LessonDeck({ n }: { n: number }) {
  const { state, setState, ready, setActiveModule, requestCoach } = useDemo();
  const [slide, setSlide] = useState(0);
  const [checks, setChecks] = useState<Record<number, number>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<number | null>(null);
  const deck = LESSON_DECKS[n];
  const kit = MODULE_KITS[n];
  const module = MODULES.find((m) => m.n === n);
  useEffect(() => {
    setActiveModule(n);
  }, [n, setActiveModule]);
  if (!deck || !kit || !module) return null;
  const current = deck.slides[slide];
  if (!current) return null;
  function grade() {
    if (!deck) return;
    const correct = deck.mastery.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
    setResult(correct);
    setState((old) => recordScore(old, n, correct));
  }
  const action = n === 1 ? "/watchlist" : n === 4 || n === 5 || n === 9 ? "/radar" : "/portfolio";
  return (
    <div
      className="space-y-4"
      tabIndex={0}
      aria-label={`Module ${n} lesson deck`}
      onKeyDown={(e) => {
        const target = e.target;
        if (
          target instanceof HTMLElement &&
          (target.matches("input,textarea,select,button") || target.isContentEditable)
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
      <div className="grid grid-cols-15 gap-1" role="group" aria-label="Lesson slide progress">
        {deck.slides.map((s, i) => (
          <Button
            key={i}
            variant="ghost"
            className={`h-2 min-w-0 rounded-sm p-0 ${i <= slide ? "bg-tone-teal hover:bg-tone-teal" : "bg-muted hover:bg-secondary"}`}
            title={`Slide ${i + 1}: ${s.title}`}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === slide ? "step" : undefined}
            onClick={() => setSlide(i)}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-tone-teal">{DECK_ACTS[slideAct(slide)]}</p>
        <p className="text-muted-foreground">
          Slide {slide + 1} of 15 · {deck.full ? "Complete foundation deck" : "Expansion draft"}
        </p>
      </div>
      <div className="flex flex-wrap gap-1">
        {kit.acara.map((code) => (
          <span
            key={code}
            title={ACARA_V9[code]}
            className="rounded-sm bg-tone-teal-soft px-2 py-1 text-[10px] text-tone-teal"
          >
            {code} · draft
          </span>
        ))}
        <span className="rounded-sm bg-tone-sky-soft px-2 py-1 text-[10px] text-tone-sky">
          QCAA · draft mapping
        </span>
      </div>
      <section className="min-h-72 border-y bg-secondary/40 px-3 py-6 sm:px-6" aria-live="polite">
        <h4 className="text-2xl font-bold leading-snug">{current.title}</h4>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed">
          {current.points.map((p) => (
            <li key={p} className="border-l-2 border-tone-teal/30 pl-3">
              {p}
            </li>
          ))}
        </ul>
        {current.visual ? <DeckDiagram kind={current.visual} /> : null}
        {current.question ? (
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">{current.question.prompt}</legend>
            <div className="grid gap-2">
              {current.question.options.map((opt, j) => (
                <Button
                  key={opt}
                  variant={checks[slide] === j ? "secondary" : "outline"}
                  className="h-auto min-h-10 justify-start whitespace-normal text-left"
                  aria-pressed={checks[slide] === j}
                  onClick={() => setChecks((old) => ({ ...old, [slide]: j }))}
                >
                  {opt}
                </Button>
              ))}
            </div>
            {checks[slide] !== undefined ? (
              <p role="status" className="mt-3 text-sm">
                <strong>
                  {checks[slide] === current.question.answer ? "Correct. " : "Not quite. "}
                </strong>
                {current.question.explanation}
              </p>
            ) : null}
          </fieldset>
        ) : null}
        {current.kind === "coach" ? (
          <Button
            className="mt-5 h-auto min-h-10 whitespace-normal"
            onClick={() => requestCoach(deck.coachPrompt, n)}
          >
            <MessageCircleQuestion />
            Ask the Simulation Coach
          </Button>
        ) : null}
        {current.kind === "mastery" ? (
          <div className="mt-5 space-y-4">
            {deck.mastery.map((q, i) => (
              <fieldset key={q.prompt}>
                <legend className="mb-2 text-sm font-semibold">
                  {i + 1}. {q.prompt}
                </legend>
                <div className="grid gap-2">
                  {q.options.map((opt, j) => (
                    <label
                      key={opt}
                      className="flex items-start gap-2 rounded-md border bg-card p-3 text-sm"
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
                {result >= 2 ? "Passed · best score saved · 100 demo XP once" : "Review and retry"}
              </p>
            ) : null}
          </div>
        ) : null}
        {current.kind === "mission" ? (
          <div className="mt-5 space-y-3">
            <p className="text-sm font-semibold text-tone-teal">
              {missionComplete(state, n)
                ? "Mission complete in your simulation"
                : "Gather evidence and discuss your result"}
            </p>
            {n === 8 ? (
              <a href="#super-simulator" className="text-sm font-semibold text-primary">
                Open the super simulator below ↓
              </a>
            ) : n === 10 ? (
              <Button variant="outline" onClick={() => setSlide(13)}>
                Return to mastery check
              </Button>
            ) : (
              <Button asChild>
                <DemoLink to={action}>
                  <ArrowRight />
                  {action === "/watchlist"
                    ? "Open Watchlist"
                    : action === "/radar"
                      ? "Open ASX Radar"
                      : "Open Portfolio"}
                </DemoLink>
              </Button>
            )}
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
            />
          </div>
        ) : null}
      </section>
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
        <span className="text-xs tabular-nums text-muted-foreground">{slide + 1} / 15</span>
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
