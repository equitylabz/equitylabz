import {
  Landmark,
  Shield,
  BarChart3,
  Globe,
  Crosshair,
  PieChart,
  ShieldAlert,
  PiggyBank,
  Leaf,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { MODULES, type Module } from "@/lib/modules";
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

export function LessonPreview({ module }: { module: Module }) {
  return (
    <div className="space-y-5">
      <DialogTitle className="pr-5 text-2xl leading-snug">
        {module.n}. {module.title}
      </DialogTitle>
      <DialogDescription>
        15-slide classroom deck · teacher guide, activity, assessment and answer key · curriculum
        mapping pending educator review
      </DialogDescription>
      <ModuleKit n={module.n} />
      {module.n === 8 ? (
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
          <p className="mt-2 text-sm">Mastery {Math.round(progress.mastery)}% · {progress.completed}/10 demo lessons passed · {demoXp(state)} demo XP</p>
        </div>
        <JcuCredentialModal />
      </div>
      <Progress className="mt-4" value={progress.completed * 10} aria-label="Demo course completion" />
      <p className="mt-2 text-xs text-muted-foreground">Mastery uses best attempts across all ten modules; unattempted modules count as zero. This is not an issued credential; expansion-draft decks still require educator review.</p>
    </section>
  );
}
const MODULE_ICONS = [
  Landmark,
  Shield,
  BarChart3,
  Globe,
  Crosshair,
  PieChart,
  ShieldAlert,
  PiggyBank,
  Leaf,
  GraduationCap,
];

function ModuleBadge({ n }: { n: number }) {
  const Icon = MODULE_ICONS[n - 1] ?? Landmark;
  return (
    <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-tone-teal/40 bg-tone-emerald-soft text-tone-teal">
      <Icon className="size-5" strokeWidth={1.75} />
      <span className="absolute -bottom-1 -right-1 rounded-full bg-tone-teal px-1 text-[9px] font-bold text-primary-foreground tabular-nums">
        {String(n).padStart(2, "0")}
      </span>
    </span>
  );
}

export function ModuleList({ initialOpen }: { initialOpen?: number }) {
  const { state } = useDemo();
  return (
    <ol className="space-y-3">
      {MODULES.map((m) => (
        <li key={m.n}>
          <Dialog defaultOpen={initialOpen === m.n}>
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
                    <span className="rounded-sm border border-tone-teal/30 bg-tone-teal-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-teal">
                      ACARA v9.0 · Yr 9–10 · draft mapping
                    </span>
                    <span className="rounded-sm border border-tone-navy/20 bg-tone-navy-soft px-1.5 py-0.5 text-[10px] font-semibold text-tone-navy">
                      QCAA Senior Business · draft mapping
                    </span>
                  </span>
                  <span className="mt-2 block text-xs text-primary">
                    {(state.scores[String(m.n)] ?? 0) >= 2
                      ? "Passed · revisit deck"
                      : m.n === 1
                        ? "Complete foundation deck · start"
                        : "15-slide expansion draft · start"}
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
