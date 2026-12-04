import { useState } from "react";
import { Send, LoaderCircle, ArrowUpRight, Trash2 } from "lucide-react";
import { useEquityCoach } from "@/hooks/use-equity-coach";
import { contextualQuestions } from "@/lib/equity-coach";
import { MODULES } from "@/lib/modules";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CoachConversation({ initialPrompt = "", compact = false }: { initialPrompt?: string; compact?: boolean }) {
  const { state, coachIdentity, coachWorkspace, coachMessages, setCoachMessages, coachBusy, submit, activeModule } = useEquityCoach();
  const [prompt, setPrompt] = useState(initialPrompt);
  const questions = contextualQuestions(state, coachWorkspace.draft.code, coachIdentity.goal);
  async function send(question: string, module?: number) {
    if (coachBusy || !question.trim()) return;
    await submit(question, module); setPrompt("");
  }
  return (
    <div className="space-y-5">
      <div className={`grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
        {questions.map((q) => <Button key={q.prompt} variant="outline" disabled={coachBusy} onClick={() => void send(q.prompt, q.module)} className="h-auto min-h-16 items-start justify-between gap-3 whitespace-normal rounded-lg bg-card p-3 text-left">
          <span><span className="mb-1 block text-[10px] font-bold uppercase text-tone-violet">{q.topic} · Module {q.module}</span><span className="block text-sm">{q.label}</span></span><ArrowUpRight className="mt-1 shrink-0 text-tone-teal" />
        </Button>)}
        <Button variant="ghost" disabled={coachBusy} onClick={() => void send("Explain Current Lesson Concept")} className={`h-auto min-h-9 justify-start whitespace-normal text-left text-tone-teal ${compact ? "" : "sm:col-span-2"}`}>Module {activeModule} · {MODULES.find((m) => m.n === activeModule)?.title}</Button>
      </div>
      <div className="flex items-center justify-between border-b pb-2"><h2 className="font-bold">Conversation with {coachIdentity.nickname}</h2>{coachMessages.length ? <Button variant="ghost" size="icon" title="Clear conversation" aria-label="Clear conversation" disabled={coachBusy} onClick={() => setCoachMessages([])}><Trash2 className="size-4" /></Button> : null}</div>
      <div role="log" aria-label="Equity Coach conversation" aria-live="polite" className={`space-y-4 overflow-y-auto ${compact ? "max-h-[40dvh]" : "max-h-[600px]"}`}>
        {!coachMessages.length ? <p className="py-3 text-sm leading-relaxed text-muted-foreground">{coachIdentity.tone === "curious" ? "What can we observe—and what are we assuming?" : coachIdentity.tone === "concise" ? "Start with evidence. What do you want to understand?" : "Let’s build your confidence, one observation at a time."} Waiting for more evidence is a valid decision.</p> : null}
        {coachMessages.map((message, index) => <div key={index} className="space-y-2">
          <p className="border-l-2 border-tone-sky pl-3 text-sm font-semibold">{message.question}</p>
          <div className="rounded-lg border bg-tone-teal-soft p-4"><p className="text-xs font-bold text-tone-teal">{coachIdentity.nickname} · Equity Coach</p><p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p><p className="mt-3 text-[11px] text-muted-foreground">{message.source} · sample simulation, not financial advice</p></div>
        </div>)}
      </div>
      {coachBusy ? <p role="status" className="flex items-center gap-2 text-sm text-tone-violet"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />Examining the classroom evidence…</p> : null}
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void send(prompt); }}>
        <Textarea aria-label="Question for Equity Coach" maxLength={1000} rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask a classroom question" />
        <Button type="submit" size="icon" title="Send question" aria-label="Send question" disabled={coachBusy || !prompt.trim()}><Send /></Button>
      </form>
      <p className="text-xs leading-relaxed text-muted-foreground">Do not include personal details. Questions outside the supported classroom topics receive a local safety response. Conversations are shared across coach views for this visit, not saved or shared with teachers.</p>
    </div>
  );
}