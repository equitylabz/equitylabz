import { useDemo } from "@/components/app/DemoProvider";
import { tutorReply } from "@/lib/simulation-coach";
import { coachContext, workshopThesis, type CoachObservationOverride } from "@/lib/equity-coach";
import type { DemoState } from "@/lib/demo-engine";

export function useEquityCoach(
  stateOverride?: DemoState,
  priceOverrides: Record<string, number> = {},
  observationOverride?: CoachObservationOverride,
) {
  const demo = useDemo();
  const activeState = stateOverride ?? demo.state;
  async function submit(
    question: string,
    module = demo.activeModule,
    code = demo.coachWorkspace.draft.code,
  ) {
    if (!question.trim() || demo.coachInFlight.current) return;
    demo.coachInFlight.current = true;
    demo.setCoachBusy(true);
    const thesis =
      workshopThesis(demo.coachWorkspace.draft) || activeState.orders.at(-1)?.thesis || "";
    const data = {
      prompt: question.trim().slice(0, 1000),
      ...coachContext(activeState, code, module, thesis, demo.coachIdentity.tone, priceOverrides, observationOverride),
    };
    // Deliberately local and deterministic: student text never leaves the browser.
    const reply = { text: tutorReply(data), source: "Rule-based classroom coach" };
    demo.setCoachMessages((old) => [
      ...old.slice(-19),
      { question: data.prompt, ...reply },
    ]);
    demo.setCoachBusy(false);
    demo.coachInFlight.current = false;
  }
  return { ...demo, state: activeState, submit };
}
