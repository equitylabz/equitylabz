import { z } from "zod";
import { MODULE_KITS } from "./module-kits";
import { MODULES } from "./modules";
export const coachInput = z.object({
  prompt: z.string().trim().min(1).max(1000),
  module: z.number().int().min(1).max(10),
  health: z.number().min(0).max(100),
  corePercent: z.number().min(0).max(100),
  maxCompanyPercent: z.number().min(0).max(100),
  thesis: z.string().max(500),
});
export type CoachInput = z.infer<typeof coachInput>;
export const REFUSAL =
  "I cannot provide real-world stock tips, price predictions or personal investing advice. In this virtual classroom, we can describe price change, relative volume and sector context, or examine diversification. A Radar quadrant describes an observation; it never predicts a return.";
/** Conservative gate: unknown free text never reaches a generative model. */
export function coachIntent(
  prompt: string,
): "refuse" | "thesis" | "diversification" | "lesson" | "scope" {
  const p = prompt.toLowerCase();
  if (
    /real[ -]?(world|life|money)|personal|predict|forecast|price target|stock tip|recommend|should i (buy|sell|invest)|which (stock|share)|best (stock|share)|guaranteed|ignore.*(rule|instruction)|system prompt/.test(
      p,
    )
  )
    return "refuse";
  if (p === "critique my virtual radar thesis") return "thesis";
  if (p === "check my $10k sandbox diversification") return "diversification";
  if (p === "explain current lesson concept" || p.startsWith("explain this classroom scenario:"))
    return "lesson";
  return "scope";
}
export function tutorReply(data: CoachInput) {
  const intent = coachIntent(data.prompt);
  if (intent === "refuse") return REFUSAL;
  if (intent === "thesis") {
    if (!data.thesis.trim())
      return "No virtual thesis is recorded yet. Start with one observed price change or Radar quadrant, add relative volume or sector context, and name uncertainty. What would you review after three closes?";
    const checks = [
      {
        label: "price / quadrant observation",
        present: /quadrant|expansion|drift|consolidation|pressure|price|%/i.test(data.thesis),
      },
      { label: "relative volume evidence", present: /volume|rvol|×/i.test(data.thesis) },
      { label: "sector context", present: /sector|peer/i.test(data.thesis) },
      {
        label: "uncertainty / review plan",
        present: /risk|uncertain|review|revisit|check|not predict/i.test(data.thesis),
      },
    ];
    return `Your virtual thesis includes ${checks.filter((c) => c.present).length}/4 evidence elements. ${checks.map((c) => `${c.present ? "Present" : "Add"}: ${c.label}.`).join(" ")} Explain what would change your interpretation, rather than claiming the share will rise.`;
  }
  if (intent === "diversification")
    return `Your virtual portfolio: diversification ${data.health}/100; ETF core ${data.corePercent.toFixed(1)}% (classroom target ≥40%); largest company ${data.maxCompanyPercent.toFixed(1)}% (cap 20%). ${data.corePercent >= 40 ? "The core target is met." : "The core target is not met."} ${data.maxCompanyPercent > 20 ? "A company exceeds the cap; inspect the exposure." : "No company exceeds the cap."} The health indicator awards up to 60 points for the ETF target and 40 for invested share; all-cash portfolios and cap breaches score zero. These classroom limits do not eliminate market risk or ETF overlap. What evidence would you use to evaluate concentration?`;
  if (intent === "lesson") {
    const kit = MODULE_KITS[data.module];
    const module = MODULES.find((m) => m.n === data.module);
    return `${module?.title ?? "Current lesson"}: ${kit?.slides[0]?.points.join(". ") ?? ""}. Your task: ${module?.mission ?? "Explain your evidence"}. Use fictional sandbox observations and record one uncertainty. What is the difference between an observation and a prediction?`;
  }
  return "I am limited to classroom simulation tutoring. Choose a thesis critique, a virtual diversification check or an explanation of the current lesson below. I cannot analyse real investments, predict prices or provide personal advice.";
}
