import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  COACH_AVATARS,
  COACH_GOALS,
  COACH_PERSONALITIES,
  coachIdentitySchema,
  type CoachIdentity,
} from "@/lib/equity-coach";
import { CoachAvatar, CoachPresence } from "./CoachAvatar";

type GenderFilter = "all" | "female" | "male" | "neutral";

function greeting(identity: CoachIdentity) {
  return identity.personality === "analyst"
    ? `I’m ${identity.nickname}. Let’s compare the evidence, name the uncertainty and choose one thing to check.`
    : identity.personality === "challenger"
      ? `I’m ${identity.nickname}. What do you notice—and what could be another explanation?`
      : `I’m ${identity.nickname}. We can build your confidence one observation at a time.`;
}

export function CoachSetup({ onSaved }: { onSaved?: () => void }) {
  const {
    coachIdentity,
    updateCoachIdentity,
    coachIdentityLoading,
    coachIdentityError,
    retryCoachIdentity,
    guest,
  } = useDemo();
  const [identity, setIdentity] = useState<CoachIdentity>(coachIdentity);
  const [gender, setGender] = useState<GenderFilter>("all");
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setIdentity(coachIdentity), [coachIdentity]);
  function change(values: Partial<CoachIdentity>) {
    setIdentity((old) => ({ ...old, ...values }));
    setError("");
  }
  const visibleAvatars = COACH_AVATARS.filter(
    (avatar) => gender === "all" || avatar.gender === gender,
  );
  const suggestion = COACH_AVATARS.find((avatar) => avatar.id === identity.avatar)?.label ?? "Ava";
  function save() {
    const parsed = coachIdentitySchema.safeParse(identity);
    if (!parsed.success) {
      setError("Give your coach a nickname of 1–24 characters and choose a character and personality.");
      return;
    }
    setSaving(true);
    setError("");
    void updateCoachIdentity(parsed.data)
      .then(() => onSaved?.())
      .catch(() => setError("Your setup could not be saved. Your choices are still here; please try again."))
      .finally(() => setSaving(false));
  }
  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Three quick choices</h2>
            <span className="text-sm font-semibold text-tone-violet">Step {step} of 3</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2" aria-label={`Coach setup step ${step} of 3`}>
            {[1, 2, 3].map((number) => (
              <span key={number} className={`h-1.5 rounded-full ${number <= step ? "bg-primary" : "bg-muted"}`} />
            ))}
          </div>
        </div>
        {coachIdentityError ? (
          <div role="alert" className="flex flex-wrap items-center gap-2 border-l-2 border-tone-amber bg-tone-amber-soft p-3 text-sm">
            Your saved setup could not be loaded.
            <Button type="button" variant="outline" size="sm" onClick={retryCoachIdentity}>Try loading again</Button>
          </div>
        ) : null}
        {step === 1 ? (
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold">Pick your coach</legend>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter coach characters by gender">
              {(["all", "female", "male", "neutral"] as const).map((filter) => (
                <Button key={filter} type="button" size="sm" variant={gender === filter ? "secondary" : "outline"} aria-pressed={gender === filter} onClick={() => setGender(filter)}>
                  {filter[0]?.toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {visibleAvatars.map((avatar) => {
                const preview = { ...identity, avatar: avatar.id };
                return (
                  <button key={avatar.id} type="button" aria-pressed={identity.avatar === avatar.id} onClick={() => change({ avatar: avatar.id, nickname: COACH_AVATARS.some((item) => item.label === identity.nickname) ? avatar.label : identity.nickname })} className={`flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-ring ${identity.avatar === avatar.id ? "border-primary bg-secondary" : "bg-card hover:border-primary"}`}>
                    <CoachAvatar identity={preview} size="lg" />
                    <span className="font-bold">{avatar.label}</span>
                    <span className="text-xs text-muted-foreground">{avatar.detail}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}
        {step === 2 ? (
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold">Pick a personality</legend>
            <div className="grid gap-3">
              {COACH_PERSONALITIES.map((personality) => (
                <button key={personality.value} type="button" aria-pressed={identity.personality === personality.value} onClick={() => change({ personality: personality.value, tone: personality.tone })} className={`min-h-24 rounded-xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-ring ${identity.personality === personality.value ? "border-tone-violet bg-tone-violet-soft" : "bg-card"}`}>
                  <span className="font-bold">{personality.label}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{personality.detail}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Personality changes tone and questions everywhere, never the facts or safety rules.</p>
          </fieldset>
        ) : null}
        {step === 3 ? (
          <div className="space-y-6">
            <div className="max-w-sm space-y-2">
              <Label htmlFor="coach-name" className="text-lg font-semibold">Name your coach</Label>
              <Input id="coach-name" value={identity.nickname} maxLength={24} onChange={(event) => change({ nickname: event.target.value })} disabled={coachIdentityLoading} />
              <Button type="button" variant="ghost" size="sm" onClick={() => change({ nickname: suggestion })}><RotateCcw />Use suggestion: {suggestion}</Button>
              <p className="text-xs text-muted-foreground">Use a made-up nickname, not your personal details.</p>
            </div>
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">My learning focus</legend>
              <RadioGroup value={identity.goal} onValueChange={(value) => { const goal = coachIdentitySchema.shape.goal.safeParse(value); if (goal.success) change({ goal: goal.data }); }} disabled={coachIdentityLoading}>
                {COACH_GOALS.map((goal) => (
                  <Label key={goal.value} htmlFor={`goal-${goal.value}`} className="flex min-h-11 items-center gap-3"><RadioGroupItem id={`goal-${goal.value}`} value={goal.value} />{goal.label}</Label>
                ))}
              </RadioGroup>
            </fieldset>
            <p className="text-xs leading-relaxed text-muted-foreground">{guest ? "Device-only guest setup: choices last for this visit and are not saved to an account." : "Your setup is private and saved to your account across devices."}</p>
          </div>
        ) : null}
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <Button type="button" variant="outline" disabled={step === 1 || saving} onClick={() => setStep((old) => Math.max(1, old - 1))}><ArrowLeft />Back</Button>
          {step < 3 ? (
            <Button type="button" onClick={() => setStep((old) => Math.min(3, old + 1))}>Continue<ArrowRight /></Button>
          ) : (
            <Button type="button" disabled={saving || coachIdentityLoading || coachIdentityError} onClick={save}>
              {saving || coachIdentityLoading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Check />}
              {saving ? "Saving…" : "Meet your Equity Coach"}
            </Button>
          )}
        </div>
      </div>
      <aside className="h-fit space-y-5 rounded-2xl border border-primary/20 bg-tone-emerald-soft p-5 lg:sticky lg:top-5">
        <p className="text-xs font-bold uppercase tracking-wide text-tone-emerald">Live preview</p>
        <CoachPresence identity={identity} />
        <blockquote className="border-l-2 border-tone-emerald pl-3 text-sm leading-relaxed">{greeting(identity)}</blockquote>
        <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />Simulation learning only. No stock tips, predictions or personal financial advice.</p>
      </aside>
    </div>
  );
}
