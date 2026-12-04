import { useEffect, useState } from "react";
import { Compass, Check, LoaderCircle, ShieldCheck } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { COACH_TONES, COACH_GOALS, coachIdentitySchema, type CoachIdentity } from "@/lib/equity-coach";

export function CoachSetup({ onSaved }: { onSaved?: () => void }) {
  const { coachIdentity, updateCoachIdentity, coachIdentityLoading, coachIdentityError, retryCoachIdentity, guest } = useDemo();
  const [identity, setIdentity] = useState<CoachIdentity>(coachIdentity);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => { setIdentity(coachIdentity); }, [coachIdentity]);
  function change(values: Partial<CoachIdentity>) { setIdentity((old) => ({ ...old, ...values })); setSaved(false); }
  return (
    <form className="grid gap-7 py-4 lg:grid-cols-[minmax(0,1fr)_240px]" onSubmit={(e) => {
      e.preventDefault();
      const parsed = coachIdentitySchema.safeParse(identity);
      if (!parsed.success) { setError("Give your coach a nickname of 1–24 characters."); return; }
      setSaving(true); setError(""); setSaved(false);
      void updateCoachIdentity(parsed.data).then(() => { setSaved(true); onSaved?.(); }).catch(() => {
        setError("Your setup could not be saved. Your choices are still here; please try again.");
      }).finally(() => setSaving(false));
    }}>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold">Make your coach your own</h2>
          <p className="mt-1 text-sm text-muted-foreground">A thinking partner for your practice decisions. You stay in charge.</p>
        </div>
        {coachIdentityError ? <div role="alert" className="flex flex-wrap items-center gap-2 border-l-2 border-tone-amber bg-tone-amber-soft p-3 text-sm">Your saved setup could not be loaded. <Button type="button" variant="outline" size="sm" onClick={retryCoachIdentity}>Try loading again</Button></div> : null}
        <div className="max-w-sm space-y-2">
          <Label htmlFor="coach-name">Coach nickname</Label>
          <Input id="coach-name" value={identity.nickname} maxLength={24} onChange={(e) => change({ nickname: e.target.value })} disabled={coachIdentityLoading} />
          <p className="text-xs text-muted-foreground">Use a made-up nickname, not your personal details.</p>
        </div>
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Conversation style</legend>
          <RadioGroup value={identity.tone} onValueChange={(value) => {
            const tone = coachIdentitySchema.shape.tone.safeParse(value); if (tone.success) change({ tone: tone.data });
          }} className="grid gap-2 sm:grid-cols-3" disabled={coachIdentityLoading}>
            {COACH_TONES.map((tone) => <Label key={tone.value} htmlFor={`tone-${tone.value}`} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 ${identity.tone === tone.value ? "border-tone-violet bg-tone-violet-soft" : "bg-card"}`}>
              <RadioGroupItem id={`tone-${tone.value}`} value={tone.value} className="mt-0.5 shrink-0" />
              <span><span className="block font-bold">{tone.label}</span><span className="mt-1 block text-xs font-normal leading-relaxed text-muted-foreground">{tone.detail}</span></span>
            </Label>)}
          </RadioGroup>
        </fieldset>
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">My learning focus</legend>
          <RadioGroup value={identity.goal} onValueChange={(value) => {
            const goal = coachIdentitySchema.shape.goal.safeParse(value); if (goal.success) change({ goal: goal.data });
          }} disabled={coachIdentityLoading}>
            {COACH_GOALS.map((goal) => <Label key={goal.value} htmlFor={`goal-${goal.value}`} className="flex items-center gap-3 py-2"><RadioGroupItem id={`goal-${goal.value}`} value={goal.value} />{goal.label}</Label>)}
          </RadioGroup>
        </fieldset>
        <p className="text-xs text-muted-foreground">Style changes the conversation, never the evidence or safety rules. {guest ? "Guest choices last only for this visit." : "Coach setup is private and saved to your account across devices."}</p>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || coachIdentityLoading || coachIdentityError}>{saving || coachIdentityLoading ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Check />} {saving ? "Saving…" : "Save coach setup"}</Button>
          {saved ? <p role="status" className="text-sm text-tone-emerald">Coach setup saved.</p> : null}
        </div>
      </div>
      <aside className="space-y-5 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <div className="flex size-16 items-center justify-center rounded-full bg-home-hero text-home-up shadow-home-glow"><Compass className="size-9" strokeWidth={1.4} /></div>
        <div><p className="text-xl font-bold">{identity.nickname.trim() || "Your coach"}</p><p className="mt-1 text-sm text-tone-violet">Your Equity Coach</p></div>
        <blockquote className="border-l-2 border-tone-emerald pl-3 text-sm leading-relaxed">{identity.tone === "concise" ? "Describe the evidence. Name the uncertainty. What would you check next?" : identity.tone === "curious" ? "What do you notice—and what could be another explanation? Let’s look closer." : "You don’t need all the answers. Let’s start with one observation and build your reasoning."}</blockquote>
        <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />Simulation learning only. No stock tips, predictions or personal financial advice.</p>
      </aside>
    </form>
  );
}