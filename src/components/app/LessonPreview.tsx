import { ArrowRight, Lock, ThumbsUp } from "lucide-react";
import { MODULES, COURSE_PHASES, type Module } from "@/lib/modules";
import { demoXp } from "@/lib/demo-engine";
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
import { SuperSimulator } from "./SuperSimulator";
import { ModuleKit } from "./ModuleKit";
import { pathwayProgress } from "@/lib/education-ecosystem";
import { JcuCredentialModal } from "./JcuCredentialModal";
import { CurriculumIcon } from "./CurriculumIcon";
import { CheckCircle2 } from "lucide-react";
import { moduleCompleted, moduleTasks } from "@/lib/module-progress";

/** Completed badge, or how many of the module's tasks are done. */
function ModuleStatus({ n }: { n: number }) {
  const { state } = useDemo();
  const tasks = moduleTasks(state, n);
  const done = tasks.filter((t) => t.done).length;
  if (moduleCompleted(state, n))
    return (
      <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-tone-emerald-soft px-2.5 py-1 font-bold text-tone-emerald">
          <CheckCircle2 className="size-4" aria-hidden /> Completed
        </span>
        <span className="text-muted-foreground">Quiz passed · {done} of {tasks.length} tasks done{done < tasks.length ? " · the rest are optional extra XP" : " · nothing left to do"}</span>
      </span>
    );
  return (
    <span className="mt-2 block text-xs font-semibold text-primary">
      {done ? `In progress · ${done} of ${tasks.length} tasks done · continue` : `${tasks.length} tasks · start`}
    </span>
  );
}

import { GuestLock } from "./GuestLock";
import { showcaseLocked } from "@/lib/guest-access";

export function LessonPreview({ module }: { module: Module }) {
  const { guest } = useDemo();
  return (
    <div className="space-y-5">
      <DialogTitle className="pr-5 text-2xl leading-snug">
        {module.position}. {module.title}
      </DialogTitle>
      <DialogDescription>
        15-slide classroom deck · teacher guide, activity, assessment and answer key · curriculum
        mapping pending educator review
      </DialogDescription>
      {showcaseLocked(guest, "module", module.n) ? <GuestLock title={`Module ${module.position} locked`} /> : <ModuleKit n={module.n} />}
      {!showcaseLocked(guest, "module", module.n) && module.n === 8 ? (
        <div id="super-simulator">
          <SuperSimulator />
        </div>
      ) : null}
    </div>
  );
}
export function CertificateBanner() {
  const { state } = useDemo();
  const progress = pathwayProgress(state);
  return (
    <section className="border-y bg-secondary px-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-primary">Equitylabz learning record</p>
          <h2 className="mt-1 text-xl font-bold">Equity & Market Literacy</h2>
          <p className="mt-2 text-sm">
            Mastery {Math.round(progress.mastery)}% · {progress.completed}/10 demo lessons passed ·{" "}
            {demoXp(state)} demo XP
          </p>
        </div>
        <JcuCredentialModal />
      </div>
      <Progress
        className="mt-4"
        value={progress.completed * 10}
        aria-label="Demo course completion"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Mastery uses best attempts across all ten modules; unattempted modules count as zero. This
        is not an issued credential; expansion-draft decks still require educator review.
      </p>
    </section>
  );
}
export function ModuleList({ initialOpen }: { initialOpen?: number }) {
  const { guest, state } = useDemo();
  return (
    <div className="space-y-7">
      <p className="text-xs text-muted-foreground">
        Existing scores and earned XP are retained as learning credit. Course numbers show the new
        sequence; revisiting updated material never pays mastery XP twice.
      </p>
      {COURSE_PHASES.map((phase, phaseIndex) => (
        <section key={phase} aria-label={phase}>
          <div className="mb-3 flex items-center gap-3">
            <span className="rounded-lg bg-tone-violet-soft px-2 py-1 font-mono text-xs text-tone-violet">
              PHASE {phaseIndex + 1}
            </span>
            <h2 className="text-lg font-bold">{phase}</h2>
          </div>
          <ol className="space-y-3">
            {MODULES.filter((m) => m.phase === phaseIndex).map((m) => (
              <li key={m.n}>
                <Dialog defaultOpen={initialOpen === m.n}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-auto w-full justify-start gap-4 whitespace-normal bg-card p-4 text-left"
                    >
                      <span className="relative shrink-0">
                        <CurriculumIcon position={m.position} />
                        {showcaseLocked(guest, "module", m.n) ? (
                          <span className="absolute -bottom-1 -left-1 grid size-5 place-items-center rounded-full bg-home-violet text-primary-foreground ring-2 ring-card">
                            <Lock className="size-3" aria-label={`Module ${m.position} locked — sign in`} />
                          </span>
                        ) : moduleCompleted(state, m.n) ? (
                          <span className="absolute -bottom-1 -left-1 grid size-5 place-items-center rounded-full bg-tone-emerald text-primary-foreground ring-2 ring-card">
                            <ThumbsUp className="size-3" aria-label={`Module ${m.position} completed`} />
                          </span>
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{m.title}{showcaseLocked(guest, "module", m.n) ? " · Locked" : ""}</span>
                        <span className="mt-1 block text-xs font-normal text-muted-foreground">
                          {m.mission}
                        </span>
                        <span className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded-sm border border-tone-teal/30 bg-tone-teal-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-teal">
                            ACARA v9 · foundation mapping · draft
                          </span>
                          <span className="rounded-sm border border-tone-navy/20 bg-tone-navy-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-navy">
                            QCAA Senior Business · draft mapping
                          </span>
                        </span>
                        <ModuleStatus n={m.n} />
                      </span>
                      <ArrowRight className="shrink-0" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl motion-reduce:animate-none">
                    <LessonPreview module={m} />
                  </DialogContent>
                </Dialog>
                {showcaseLocked(guest, "module", m.n) ? <GuestLock /> : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
