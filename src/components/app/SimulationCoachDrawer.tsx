import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, MessageCircleQuestion, Send, ShieldCheck, LoaderCircle } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { askSimulationCoach } from "@/lib/coach.functions";
import { coachIntent, tutorReply } from "@/lib/simulation-coach";
import { allocation } from "@/lib/foundation";
import { diversificationHealth } from "@/lib/classroom-learning";
import { quote } from "@/lib/demo-market";
import { totalValue } from "@/lib/demo-engine";
import { MODULES } from "@/lib/modules";

export function CoachButton() {
  const { requestCoach } = useDemo();
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-auto min-h-9 whitespace-normal text-tone-teal"
      onClick={() => requestCoach()}
    >
      <MessageCircleQuestion className="shrink-0" />
      Ask Simulation Coach
    </Button>
  );
}
export function SimulationCoachDrawer() {
  const { state, guest, activeModule, coachOpen, setCoachOpen, coachPrompt } = useDemo();
  const ask = useServerFn(askSimulationCoach);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<{ question: string; text: string; source: string }[]>(
    [],
  );
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setPrompt(coachPrompt);
  }, [coachPrompt, coachOpen]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);
  async function submit(question: string) {
    if (!question.trim() || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    const equity = totalValue(state);
    const maxCompanyPercent = Math.max(
      0,
      ...Object.entries(state.holdings).flatMap(([code, qty]) => {
        const i = quote(code, state.day);
        return i && !i.etf && equity > 0 ? [((qty * i.price) / equity) * 100] : [];
      }),
    );
    const data = {
      prompt: question.trim().slice(0, 1000),
      module: activeModule,
      health: diversificationHealth(state),
      corePercent: allocation(state)[0]?.percent ?? 0,
      maxCompanyPercent,
      thesis: state.orders.at(-1)?.thesis.slice(0, 500) ?? "",
    };
    let reply = { text: tutorReply(data), source: guest ? "Local guest tutor" : "Safety response" };
    try {
      const intent = coachIntent(data.prompt);
      if (!guest && intent !== "refuse" && intent !== "scope") reply = await ask({ data });
    } catch {
      reply = { text: tutorReply(data), source: "Local tutor · connection unavailable" };
    }
    setMessages((old) => [
      ...old.slice(-19),
      {
        question: data.prompt,
        ...reply,
        text: reply.text.replace(/\*\*/g, "").replace(/^#{1,6}\s+/gm, ""),
      },
    ]);
    setPrompt("");
    setBusy(false);
    inFlight.current = false;
  }
  return (
    <Sheet open={coachOpen} onOpenChange={setCoachOpen}>
      <SheetContent side="right" className="flex h-dvh w-full flex-col gap-4 p-4 sm:max-w-lg">
        <div className="pr-8">
          <SheetTitle className="flex items-center gap-2">
            <MessageCircleQuestion className="text-tone-teal" />
            Equitylabz Simulation Coach
          </SheetTitle>
          <SheetDescription>
            {guest ? "Local, rule-based guest tutor" : "AI tutor with local safety responses"} ·
            fictional classroom data
          </SheetDescription>
        </div>
        <div className="shrink-0 rounded-md border border-tone-amber/40 bg-tone-amber-soft p-3 text-sm text-tone-amber">
          <p className="flex items-center gap-2 font-bold">
            <ShieldCheck className="size-4 shrink-0" />
            EDUCATIONAL SIMULATION COACH ONLY
          </p>
          <p className="mt-1">
            Virtual $10k sandbox · ASX simulation and curriculum concepts only. No real-world
            financial advice, share recommendations or price predictions.
          </p>
        </div>
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <BookOpen className="size-4 shrink-0" />
          <span>
            Module {activeModule}: {MODULES.find((m) => m.n === activeModule)?.title}
            <br />
            ETF core {(allocation(state)[0]?.percent ?? 0).toFixed(1)}% · Health{" "}
            {diversificationHealth(state)}/100 · latest logged thesis
          </span>
        </div>
        <div
          className="min-h-0 flex-1 space-y-4 overflow-y-auto"
          role="log"
          aria-label="Simulation coach conversation"
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              What evidence supports your explanation? Let’s examine your virtual decisions without
              predicting returns.
            </p>
          ) : null}
          {messages.map((m, i) => (
            <div key={i} className="space-y-2">
              <p className="border-l-2 border-tone-sky pl-3 text-sm font-semibold">{m.question}</p>
              <div className="rounded-md border bg-card p-3">
                <span className="text-[10px] font-bold uppercase text-tone-teal">
                  Simulation Sandbox Tutor · Not Financial Advice
                </span>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                <p className="mt-2 text-xs text-muted-foreground">{m.source}</p>
              </div>
            </div>
          ))}
          {busy ? (
            <p className="flex items-center gap-2 text-sm" role="status">
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
              Reviewing classroom evidence…
            </p>
          ) : null}
          <div ref={end} />
        </div>
        <div className="shrink-0 space-y-2 border-t pt-3">
          <div className="grid gap-1">
            {[
              "Critique My Virtual Radar Thesis",
              "Check My $10k Sandbox Diversification",
              "Explain Current Lesson Concept",
            ].map((q) => (
              <Button
                key={q}
                size="sm"
                variant="outline"
                className="h-auto min-h-9 justify-start whitespace-normal text-left"
                disabled={busy}
                onClick={() => void submit(q)}
              >
                {q}
              </Button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit(prompt);
            }}
            className="flex items-end gap-2"
          >
            <Textarea
              aria-label="Question for simulation coach"
              maxLength={1000}
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask about the classroom simulation"
            />
            <Button
              type="submit"
              size="icon"
              title="Send question"
              aria-label="Send question"
              disabled={busy || !prompt.trim()}
            >
              <Send />
            </Button>
          </form>
          <p className="text-[10px] text-muted-foreground">
            Do not include names, account details or personal finances. Conversation is not saved.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
