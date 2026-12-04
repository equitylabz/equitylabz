import { Check, CircleDashed, MessageCircleQuestion } from "lucide-react";
import { thesisFeedback } from "@/lib/portfolio";

export function ThesisFeedbackCard({ thesis }: { thesis: string }) {
  const feedback = thesisFeedback(thesis);
  return (
    <div className="rounded-xl border border-primary/20 bg-tone-emerald-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold">Coach reasoning check</p>
        <span className="rounded-full bg-card px-3 py-1 text-xs font-bold text-tone-emerald">{feedback.score}/3</span>
      </div>
      <ul className="mt-3 space-y-2">
        {feedback.checks.map((check) => (
          <li key={check.key} className="flex gap-2 text-sm leading-relaxed">
            {check.present ? <Check className="mt-0.5 size-4 shrink-0 text-tone-emerald" /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-tone-amber" />}
            <span><strong>{check.present ? "Pass" : "Not yet"}:</strong> {check.label}.</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex gap-2 text-sm font-semibold text-tone-violet"><MessageCircleQuestion className="size-4 shrink-0" />{feedback.question}</p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">This transparent keyword check looks for reasoning elements only. It does not grade accuracy, argument quality or predict a price.</p>
    </div>
  );
}
