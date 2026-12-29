import { useState } from "react";
import { Download } from "lucide-react";
import { CRITERIA, RUBRIC_LEVELS } from "@/lib/education-ecosystem";
import { ACARA_V9 } from "@/lib/module-kits";
import { showcaseLocked } from "@/lib/guest-access";
import { CRITERION_LABELS, RUBRIC_CODES, type RubricDraft } from "@/lib/sample-feedback";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { GuestLock } from "./GuestLock";
import { feedbackReport, deliverPdf } from "@/lib/teacherboard-pdf";
import { useTeacherPdf } from "./useTeacherPdf";

export function StructuredRubric({ className, handle, guest = false, ready = true, initial }: {
  className: string; handle: string; guest?: boolean; ready?: boolean; initial?: RubricDraft;
}) {
  const [draft, setDraft] = useState<RubricDraft>(() => initial ?? { evidence: "Emerging", uncertainty: "Emerging", reflection: "Emerging", note: "" });
  const locked = showcaseLocked(guest, "feedback-export");
  const pdf = useTeacherPdf(feedbackReport(className, handle, draft), locked || !ready);
  return <section aria-label="Structured rubric" className="space-y-4 border-t pt-4">
    <h3 className="font-bold">Structured rubric</h3>
    <p className="text-xs text-muted-foreground">ACARA v9 inquiry, analysis and evaluation / QCAA reasoning · draft criteria, not an official grading standard.</p>
    <p className="text-xs text-muted-foreground">Emerging: identifies an observation. Developing: offers a partial explanation. Proficient: compares evidence and acknowledges limits. Exemplary: evaluates counter-evidence and revises reasoning.</p>
    {CRITERIA.map((criterion) => <div key={criterion} className="space-y-1.5">
      <Label htmlFor={`rubric-${criterion}`}>{CRITERION_LABELS[criterion]}</Label>
      <p className="text-[11px] text-muted-foreground">{RUBRIC_CODES[criterion]} · draft mapping: {ACARA_V9[RUBRIC_CODES[criterion]]}</p>
      <Select value={draft[criterion]} onValueChange={(value) => { const level = RUBRIC_LEVELS.find((l) => l === value); if (level) setDraft((old) => ({ ...old, [criterion]: level })); }}>
        <SelectTrigger id={`rubric-${criterion}`}><SelectValue /></SelectTrigger>
        <SelectContent>{RUBRIC_LEVELS.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent>
      </Select>
    </div>)}
    <div className="space-y-1.5"><Label htmlFor="rubric-note">Teacher feedback · sample</Label><Textarea id="rubric-note" value={draft.note} onChange={(e) => setDraft((old) => ({ ...old, note: e.target.value }))} maxLength={1000} rows={3} placeholder="What evidence is strong? What should the learner revisit?" /></div>
    <p className="text-xs text-muted-foreground">Sample feedback only. Downloading does not save a school grade or update student progress.</p>
    {locked ? <GuestLock title="Sample feedback download locked" /> : null}
    <Button type="button" disabled={locked || !ready || !pdf?.blob} onClick={() => {
      if (locked || !ready) return;
      if (pdf?.blob) void deliverPdf(pdf.blob, `Equitylabz-sample-feedback-${handle}.pdf`);
    }}><Download />Download sample feedback</Button>
    {!locked && ready && !pdf?.blob ? <p role="status" className="text-xs text-muted-foreground">{pdf?.error ? "Could not prepare the PDF. Reopen the rubric to try again." : "Preparing branded PDF…"}</p> : null}
  </section>;
}