import { useServerFn } from "@tanstack/react-start";
import { useDemo } from "@/components/app/DemoProvider";
import { askSimulationCoach } from "@/lib/coach.functions";
import { coachIntent, tutorReply } from "@/lib/simulation-coach";
import { coachContext, workshopThesis } from "@/lib/equity-coach";

export function useEquityCoach() {
  const demo = useDemo();
  const ask = useServerFn(askSimulationCoach);
  async function submit(question: string, module = demo.activeModule, code = demo.coachWorkspace.draft.code) {
    if (!question.trim() || demo.coachInFlight.current) return;
    demo.coachInFlight.current = true;
    demo.setCoachBusy(true);
    const thesis = workshopThesis(demo.coachWorkspace.draft) || demo.state.orders.at(-1)?.thesis || "";
    const data = { prompt: question.trim().slice(0, 1000), ...coachContext(demo.state, code, module, thesis, demo.coachIdentity.tone) };
    let reply = { text: tutorReply(data), source: demo.guest ? "Local guest tutor" : "Safety response" };
    try {
      const intent = coachIntent(data.prompt);
      if (!demo.guest && intent !== "refuse" && intent !== "scope") reply = await ask({ data });
    } catch {
      reply = { text: tutorReply(data), source: "Local tutor · connection unavailable" };
    } finally {
      demo.setCoachMessages((old) => [...old.slice(-19), { question: data.prompt, ...reply, text: reply.text.replace(/\*\*/g, "").replace(/^#{1,6}\s+/gm, "") }]);
      demo.setCoachBusy(false);
      demo.coachInFlight.current = false;
    }
  }
  return { ...demo, submit };
}