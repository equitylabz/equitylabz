import { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { LessonDeck } from "./LessonDeck";
import { MODULES } from "@/lib/modules";
import { ACARA_V9, MODULE_KITS, PASS_MARK, gradeAssessment } from "@/lib/module-kits";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useDemo } from "./DemoProvider";
import { GuestLock } from "./GuestLock";
import { showcaseLocked } from "@/lib/guest-access";

export function ModuleKit({ n }: { n: number }) {
  const { guest } = useDemo();
  const kit = MODULE_KITS[n];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);
  const [showKey, setShowKey] = useState(false);
  if (!kit) return null;
  if (showcaseLocked(guest, "module", n)) return <GuestLock title="Module locked" />;
  const result = gradeAssessment(kit.assessment, answers);
  return (
    <section className="border-y py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold">
          Teaching kit · Module {MODULES.find((m) => m.n === n)?.position}
        </h3>
        <span className="text-xs text-muted-foreground">
          {kit.minutes} min lesson · ACARA v9 draft mapping
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {kit.acara.map((code) => (
          <span
            key={code}
            title={ACARA_V9[code]}
            className="rounded-sm border border-tone-teal/30 bg-tone-teal-soft px-1.5 py-0.5 text-[11px] font-semibold text-tone-teal"
          >
            {code}
          </span>
        ))}
      </div>
      <Tabs defaultValue="slides" className="mt-4">
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="guide">Teacher guide</TabsTrigger>
          <TabsTrigger value="slides">Slides</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
          <TabsTrigger value="key">Answer key</TabsTrigger>
        </TabsList>
        <TabsContent value="guide" className="space-y-4 text-sm">
{guest ? <GuestLock title="Teacher guide locked" /> : <>
          <div>
            <h4 className="font-semibold">Learning objectives</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {kit.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Lesson sequence</h4>
            <ol className="mt-1 space-y-2">
              {kit.guide.map((g) => (
                <li key={g.phase} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                  <span className="font-semibold text-primary">
                    {g.phase}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {g.minutes} min
                    </span>
                  </span>
                  <span>{g.teacher}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="font-semibold">Common misconceptions</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {kit.misconceptions.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <p>
            <span className="font-semibold">Differentiation: </span>
            {kit.differentiation}
          </p>
          <div>
            <h4 className="font-semibold">Curriculum links (draft, for teacher review)</h4>
            <ul className="mt-1 space-y-1">
              {kit.acara.map((c) => (
                <li key={c}>
                  <span className="font-semibold">{c}</span> · {ACARA_V9[c]}
                </li>
              ))}
            </ul>
          </div>
        </>}
</TabsContent>
        <TabsContent value="slides">
          <LessonDeck n={n} />
        </TabsContent>
        <TabsContent value="activity" className="text-sm">
          <h4 className="font-semibold">{kit.activity.title}</h4>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {kit.activity.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3">
            <span className="font-semibold">Evidence of learning: </span>
            {kit.activity.product}
          </p>
        </TabsContent>
        <TabsContent value="assessment">
          <p className="text-sm text-muted-foreground">
            Five questions · pass with {PASS_MARK} of 5 · marked instantly
          </p>
          <div className="mt-3 space-y-4">
            {kit.assessment.map((item, i) => (
              <fieldset key={item.prompt}>
                <legend className="mb-2 text-sm font-semibold">
                  {i + 1}. {item.prompt}
                </legend>
                <div className="space-y-2">
                  {item.options.map((opt, j) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-start gap-3 rounded-md border p-2.5 text-sm ${answers[i] === j ? "border-primary bg-secondary" : ""}`}
                    >
                      <input
                        type="radio"
                        name={`kit-${n}-${i}`}
                        checked={answers[i] === j}
                        onChange={() => {
                          setAnswers((a) => ({ ...a, [i]: j }));
                          setGraded(false);
                        }}
                        className="mt-1 accent-primary"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {graded ? (
                  <p className="mt-1 text-sm">
                    <span
                      className={
                        answers[i] === item.answer
                          ? "font-semibold text-primary"
                          : "font-semibold text-destructive"
                      }
                    >
                      {answers[i] === item.answer ? "Correct. " : "Not quite. "}
                    </span>
                    {item.explanation}
                  </p>
                ) : null}
              </fieldset>
            ))}
          </div>
          <Button
            className="mt-4"
            disabled={kit.assessment.some((_, i) => answers[i] === undefined)}
            onClick={() => setGraded(true)}
          >
            <CheckCircle2 />
            Mark assessment
          </Button>
          {graded ? (
            <p role="status" className="mt-3 font-semibold">
              {result.correct}/{result.total} correct ·{" "}
              {result.passed ? "Passed" : "Review the explanations and try again"}
            </p>
          ) : null}
        </TabsContent>
        <TabsContent value="key" className="text-sm">
{guest ? <GuestLock title="Answer key locked" /> : <>
          <p className="text-muted-foreground">
            For teachers. Hide this tab when projecting the assessment.
          </p>
          {showKey ? (
            <ol className="mt-3 space-y-2">
              {kit.assessment.map((item, i) => (
                <li key={item.prompt}>
                  <span className="font-semibold">
                    {i + 1}. {item.options[item.answer]}
                  </span>{" "}
                  — {item.explanation}
                </li>
              ))}
            </ol>
          ) : (
            <Button variant="outline" className="mt-3" onClick={() => setShowKey(true)}>
              <KeyRound />
              Reveal answer key
            </Button>
          )}
        </>}
</TabsContent>
      </Tabs>
    </section>
  );
}
