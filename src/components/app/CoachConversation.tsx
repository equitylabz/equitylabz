import { useEffect, useRef, useState } from "react";
import { Send, LoaderCircle, ArrowUpRight, Trash2, Mic, MicOff, Volume2, Square } from "lucide-react";
import { useEquityCoach } from "@/hooks/use-equity-coach";
import { contextualQuestions } from "@/lib/equity-coach";
import { MODULES } from "@/lib/modules";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CoachAvatar } from "./CoachAvatar";
import type { DemoState } from "@/lib/demo-engine";
import type { CoachObservationOverride } from "@/lib/equity-coach";

type RecognitionEvent = {
  results: {
    length: number;
    [index: number]: { 0: { transcript: string }; isFinal: boolean };
  };
};
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type RecognitionConstructor = new () => Recognition;

export function CoachConversation({
  initialPrompt = "",
  compact = false,
  stateOverride,
  priceOverrides = {},
  observationOverride,
}: {
  initialPrompt?: string;
  compact?: boolean;
  stateOverride?: DemoState;
  priceOverrides?: Record<string, number>;
  observationOverride?: CoachObservationOverride;
}) {
  const { state, coachIdentity, coachWorkspace, coachMessages, setCoachMessages, coachBusy, submit, activeModule } = useEquityCoach(stateOverride, priceOverrides, observationOverride);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [listening, setListening] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [voiceStatus, setVoiceStatus] = useState("");
  const recognitionRef = useRef<Recognition | null>(null);
  const dictationRef = useRef("");
  const questions = contextualQuestions(state, coachWorkspace.draft.code, coachIdentity.goal);

  async function send(question: string, module?: number) {
    if (coachBusy || !question.trim()) return;
    await submit(question, module);
    setPrompt("");
  }

  useEffect(() => () => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  function toggleMicrophone() {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setVoiceStatus("Finishing your dictated question…");
      return;
    }
    const speechWindow = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    const Constructor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Constructor) {
      setVoiceStatus("This browser does not support speech-to-text. Typing and Send still work.");
      return;
    }
    const next = new Constructor();
    next.lang = "en-AU";
    next.interimResults = true;
    next.continuous = false;
    dictationRef.current = "";
    next.onresult = (event) => {
      let transcript = "";
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += `${event.results[index]?.[0]?.transcript ?? ""} `;
      }
      dictationRef.current = transcript.trim();
      setPrompt(transcript.trim());
      setVoiceStatus("Listening… speak now. Your words appear here as you talk.");
    };
    next.onerror = () => {
      dictationRef.current = "";
      setVoiceStatus("The microphone is unavailable or blocked. Allow microphone access, or keep typing; Send still works.");
      setListening(false);
    };
    next.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      const dictated = dictationRef.current.trim();
      dictationRef.current = "";
      if (dictated) {
        setVoiceStatus("Voice recognised. Sending your question…");
        void send(dictated);
      } else {
        setVoiceStatus("No speech was recognised. Typing and Send still work.");
      }
    };
    recognitionRef.current = next;
    setVoiceStatus("Listening… speak now. Dictation sends when you pause.");
    setListening(true);
    try {
      next.start();
    } catch {
      setVoiceStatus("The microphone could not start. Typing and Send still work.");
      setListening(false);
      recognitionRef.current = null;
    }
  }

  function listen(text: string, index: number) {
    if (!("speechSynthesis" in window)) {
      setVoiceStatus("This browser does not support spoken replies. You can still read every reply.");
      return;
    }
    window.speechSynthesis.cancel();
    if (speakingIndex === index) {
      setSpeakingIndex(null);
      setVoiceStatus("Spoken reply stopped.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-AU";
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase() === "en-au");
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      setSpeakingIndex(null);
      setVoiceStatus("Spoken reply finished.");
    };
    utterance.onerror = () => {
      setSpeakingIndex(null);
      setVoiceStatus("This reply could not be read aloud. You can still read it here.");
    };
    setSpeakingIndex(index);
    setVoiceStatus(`Playing ${coachIdentity.nickname}'s reply in Australian English where available.`);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="space-y-5">
      <section aria-labelledby="coach-questions-heading">
        <h2 id="coach-questions-heading" className="mb-3 font-bold">Questions to answer</h2>
        <div className={`grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
          {questions.map((question) => (
            <Button key={question.prompt} variant="outline" disabled={coachBusy} onClick={() => void send(question.prompt, question.module)} className="h-auto min-h-16 items-start justify-between gap-3 whitespace-normal rounded-lg bg-card p-3 text-left">
              <span><span className="mb-1 block text-[10px] font-bold uppercase text-tone-violet">{question.topic} · Module {question.module}</span><span className="block text-sm">{question.label}</span></span>
              <ArrowUpRight className="mt-1 shrink-0 text-tone-teal" />
            </Button>
          ))}
          <Button variant="ghost" disabled={coachBusy} onClick={() => void send("Explain Current Lesson Concept")} className={`h-auto min-h-11 justify-start whitespace-normal text-left text-tone-teal ${compact ? "" : "sm:col-span-2"}`}>Module {activeModule} · {MODULES.find((module) => module.n === activeModule)?.title}</Button>
        </div>
      </section>
      <div className="flex items-center justify-between border-b pb-2">
        <h2 className="font-bold">Conversation with {coachIdentity.nickname}</h2>
        {coachMessages.length ? <Button variant="ghost" size="icon" title="Clear conversation" aria-label="Clear conversation" disabled={coachBusy} onClick={() => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeakingIndex(null); setCoachMessages([]); }}><Trash2 className="size-4" /></Button> : null}
      </div>
      <div role="log" aria-label="Equity Coach conversation" aria-live="polite" className={`space-y-4 overflow-y-auto ${compact ? "max-h-[40dvh]" : "max-h-[600px]"}`}>
        {!coachMessages.length ? <p className="py-3 text-sm leading-relaxed text-muted-foreground">{coachIdentity.personality === "challenger" ? "What can we observe—and what are we assuming?" : coachIdentity.personality === "analyst" ? "Start with evidence. What do you want to understand?" : "Let’s build your confidence, one observation at a time."} Waiting for more evidence is a valid decision.</p> : null}
        {coachMessages.map((message, index) => (
          <div key={`${index}-${message.question}`} className="space-y-2">
            <p className="border-l-2 border-tone-sky pl-3 text-sm font-semibold">{message.question}</p>
            <div className="rounded-lg border bg-tone-teal-soft p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2"><CoachAvatar identity={coachIdentity} size="sm" /><p className="truncate text-xs font-bold text-tone-teal">{coachIdentity.nickname} · Equity Coach</p></div>
                <Button type="button" variant="ghost" size="sm" onClick={() => listen(message.text, index)} aria-label={speakingIndex === index ? `Stop reply ${index + 1}` : `Listen to reply ${index + 1}`}>
                  {speakingIndex === index ? <Square className="size-4" /> : <Volume2 className="size-4" />}{speakingIndex === index ? "Stop" : "Listen"}
                </Button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
              <p className="mt-3 text-[11px] text-muted-foreground">{message.source} · simulation learning, not financial advice</p>
            </div>
          </div>
        ))}
      </div>
      {coachBusy ? <p role="status" className="flex items-center gap-2 text-sm text-tone-violet"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />Checking the classroom evidence with local rules…</p> : null}
      <form className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-end gap-2" onSubmit={(event) => { event.preventDefault(); void send(prompt); }}>
        <Textarea aria-label="Question for Equity Coach" maxLength={1000} rows={2} value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask a classroom question" />
        <Button type="button" size="icon" variant={listening ? "secondary" : "outline"} title={listening ? "Stop listening" : "Dictate question in Australian English"} aria-label={listening ? "Stop listening" : "Dictate question"} aria-pressed={listening} disabled={coachBusy} onClick={toggleMicrophone} className={listening ? "animate-pulse motion-reduce:animate-none" : ""}>{listening ? <MicOff /> : <Mic />}</Button>
        <Button type="submit" size="icon" title="Send question" aria-label="Send question" disabled={coachBusy || !prompt.trim()}><Send /></Button>
      </form>
      <div aria-live="polite">{voiceStatus ? <p role="status" className="text-xs text-tone-violet">{voiceStatus}</p> : null}</div>
      <p className="text-xs leading-relaxed text-muted-foreground">Do not include personal details. Replies use local rules; student text is not sent to an AI service. Dictation may use your browser’s speech service and sends when you pause—typing always works. Conversations stay across Coach views for this visit, but are not saved or shared with teachers.</p>
    </div>
  );
}
