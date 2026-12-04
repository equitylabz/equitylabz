import { useEffect, useState } from "react";
import { Check, LoaderCircle, ShieldCheck } from "lucide-react";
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

type GenderFilter = "all" | "female" | "male" | "non-binary";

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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setIdentity(coachIdentity);
  }, [coachIdentity]);
  function change(values: Partial<CoachIdentity>) {
    setIdentity((old) => ({ ...old, ...values }));
    setSaved(false);
  }
  const visibleAvatars = COACH_AVATARS.filter(
    (avatar) => gender === "all" || avatar.gender === gender,
  );
  return (
    <form
      className="grid gap-7 py-4 lg:grid-cols-[minmax(0,1fr)_240px]"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = coachIdentitySchema.safeParse(identity);
        if (!parsed.success) {
          setError(
            "Give your coach a nickname of 1–24 characters and choose a character and personality.",
          );
          return;
        }
        setSaving(true);
        setError("");
        setSaved(false);
        void updateCoachIdentity(parsed.data)
          .then(() => {
            setSaved(true);
            onSaved?.();
          })
          .catch(() => {
            setError(
              "Your setup could not be saved. Your choices are still here; please try again.",
            );
          })
          .finally(() => setSaving(false));
      }}
    >
      <div className="space-y-7">
        <div>
          <h2 className="text-xl font-bold">Set up your coach once</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your character, name and personality follow you across Equitylabz. You stay in charge.
          </p>
        </div>
        {coachIdentityError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-2 border-l-2 border-tone-amber bg-tone-amber-soft p-3 text-sm"
          >
            Your saved setup could not be loaded.{" "}
            <Button type="button" variant="outline" size="sm" onClick={retryCoachIdentity}>
              Try loading again
            </Button>
          </div>
        ) : null}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">1. Choose a character</legend>
          <div
            className="flex flex-wrap gap-1"
            role="group"
            aria-label="Filter coach characters by gender"
          >
            {(["all", "female", "male", "non-binary"] as const).map((filter) => (
              <Button
                key={filter}
                type="button"
                size="sm"
                variant={gender === filter ? "secondary" : "ghost"}
                aria-pressed={gender === filter}
                onClick={() => setGender(filter)}
              >
                {filter === "all"
                  ? "All"
                  : filter === "non-binary"
                    ? "Non-binary"
                    : filter === "female"
                      ? "Female"
                      : "Male"}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {visibleAvatars.map((avatar) => {
              const preview = { ...identity, avatar: avatar.id };
              return (
                <button
                  key={avatar.id}
                  type="button"
                  aria-pressed={identity.avatar === avatar.id}
                  onClick={() =>
                    change({
                      avatar: avatar.id,
                      nickname: COACH_AVATARS.some((item) => item.label === identity.nickname)
                        ? avatar.label
                        : identity.nickname,
                    })
                  }
                  className={`flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-ring ${identity.avatar === avatar.id ? "border-primary bg-secondary" : "bg-card hover:border-primary"}`}
                >
                  <CoachAvatar identity={preview} />
                  <span className="font-bold">{avatar.label}</span>
                  <span className="text-xs text-muted-foreground">{avatar.detail}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">2. Choose a personality</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {COACH_PERSONALITIES.map((personality) => (
              <button
                key={personality.value}
                type="button"
                aria-pressed={identity.personality === personality.value}
                onClick={() => change({ personality: personality.value, tone: personality.tone })}
                className={`rounded-xl border p-3 text-left focus-visible:outline-2 focus-visible:outline-ring ${identity.personality === personality.value ? "border-tone-violet bg-tone-violet-soft" : "bg-card"}`}
              >
                <span className="font-bold">{personality.label}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {personality.detail}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="max-w-sm space-y-2">
          <Label htmlFor="coach-name">3. Name your coach</Label>
          <Input
            id="coach-name"
            value={identity.nickname}
            maxLength={24}
            onChange={(event) => change({ nickname: event.target.value })}
            disabled={coachIdentityLoading}
          />
          <p className="text-xs text-muted-foreground">
            Use a made-up nickname, not your personal details.
          </p>
        </div>
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">My learning focus</legend>
          <RadioGroup
            value={identity.goal}
            onValueChange={(value) => {
              const goal = coachIdentitySchema.shape.goal.safeParse(value);
              if (goal.success) change({ goal: goal.data });
            }}
            disabled={coachIdentityLoading}
          >
            {COACH_GOALS.map((goal) => (
              <Label
                key={goal.value}
                htmlFor={`goal-${goal.value}`}
                className="flex items-center gap-3 py-2"
              >
                <RadioGroupItem id={`goal-${goal.value}`} value={goal.value} />
                {goal.label}
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
        <p className="text-xs text-muted-foreground">
          Personality changes the conversation, never the evidence or safety rules.{" "}
          {guest
            ? "Guest choices last only for this visit."
            : "Coach setup is private and saved to your account across devices."}
        </p>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || coachIdentityLoading || coachIdentityError}>
            {saving || coachIdentityLoading ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
            ) : (
              <Check />
            )}{" "}
            {saving ? "Saving…" : "Save coach setup"}
          </Button>
          {saved ? (
            <p role="status" className="text-sm text-tone-emerald">
              Coach setup saved everywhere.
            </p>
          ) : null}
        </div>
      </div>
      <aside className="space-y-5 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <CoachPresence identity={identity} />
        <blockquote className="border-l-2 border-tone-emerald pl-3 text-sm leading-relaxed">
          {identity.personality === "analyst"
            ? "Describe the evidence. Name the uncertainty. What would you check next?"
            : identity.personality === "challenger"
              ? "What do you notice—and what could be another explanation? Let’s look closer."
              : "You don’t need all the answers. Let’s start with one observation and build your reasoning."}
        </blockquote>
        <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0" />
          Simulation learning only. No stock tips, predictions or personal financial advice.
        </p>
      </aside>
    </form>
  );
}
