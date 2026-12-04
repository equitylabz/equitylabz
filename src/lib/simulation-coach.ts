import { z } from "zod";
import { MODULE_KITS } from "./module-kits";
import { MODULES } from "./modules";
import { QUADRANTS } from "./demo-market";
export const coachInput = z.object({
  prompt: z.string().trim().min(1).max(1000),
  module: z.number().int().min(1).max(10),
  health: z.number().min(0).max(100),
  corePercent: z.number().min(0).max(100),
  maxCompanyPercent: z.number().min(0).max(100),
  thesis: z.string().max(1000),
  tone: z.enum(["encouraging", "curious", "concise"]).optional(),
  cashPercent: z.number().min(0).max(100).optional(),
  observation: z
    .object({
      price: z.number().finite().nonnegative(),
      change: z.number().finite(),
      volume: z.number().finite().nonnegative(),
      quadrant: z.enum(QUADRANTS),
      day: z.number().int().nonnegative(),
      label: z.string().max(80).optional(),
    })
    .optional(),
});
export type CoachInput = z.infer<typeof coachInput>;
export const REFUSAL =
  "I cannot provide real-world stock tips, price predictions or personal investing advice. In this virtual classroom, we can describe price change, relative volume and sector context, or examine diversification. A Radar quadrant describes an observation; it never predicts a return.";
/** Conservative gate: unknown free text never reaches a generative model. */
export function coachIntent(
  prompt: string,
):
  "refuse" | "thesis" | "diversification" | "lesson" | "observation" | "cash" | "review" | "scope" {
  const p = prompt.toLowerCase();
  if (
    /real[ -]?(world|life|money)|personal|predict|forecast|price target|stock tip|recommend|should i (buy|sell|invest)|which (stock|share)|best (stock|share)|guaranteed|ignore.*(rule|instruction)|system prompt/.test(
      p,
    )
  )
    return "refuse";
  if (p === "critique my virtual radar thesis") return "thesis";
  if (p === "check my $10k sandbox diversification") return "diversification";
  if (p === "explain price and relative volume") return "observation";
  if (p === "explain cash and opportunity cost") return "cash";
  if (p === "review latest simulation decision") return "review";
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
    return `Your virtual thesis includes possible signals for ${checks.filter((c) => c.present).length}/4 evidence elements. ${checks.map((c) => `${c.present ? "Possible signal" : "Consider adding"}: ${c.label}.`).join(" ")} This keyword check cannot judge accuracy or argument quality. Explain what would change your interpretation, rather than claiming the share will rise.`;
  }
  if (intent === "diversification")
    return `Your virtual portfolio: diversification ${data.health}/100; ETF core ${data.corePercent.toFixed(1)}% (classroom target ≥40%); largest company ${data.maxCompanyPercent.toFixed(1)}% (cap 20%). ${data.corePercent >= 40 ? "The core target is met." : "The 40% ETF target is a gentle reminder, not an order block. You can keep investigating or choose not to trade."} ${data.maxCompanyPercent > 20 ? "A company exceeds the cap; inspect the exposure." : "No company exceeds the cap."} The health indicator awards up to 40 points for the ETF target, 30 for spread and balance, and 30 for invested share; all-cash portfolios score zero and a company-cap breach removes spread-and-balance points. These classroom limits do not eliminate market risk or ETF overlap. What evidence would you use to evaluate concentration?`;
  if (intent === "observation") {
    const o = data.observation;
    return o
      ? `At ${o.label ?? `sample close ${o.day + 1}`}, the selected instrument closed at $${o.price.toFixed(2)}, changed ${o.change.toFixed(2)}%, and had relative volume ${o.volume.toFixed(2)}×: ${o.quadrant}. Relative volume compares trading activity with its baseline, not investor sentiment. A quadrant describes price and activity together; it does not explain why or predict the next close. What other evidence would you need to test an explanation?`
      : "Choose a simulation instrument to examine its sample price and relative volume. What does activity tell you, and what does it leave unknown?";
  }
  if (intent === "cash")
    return `Virtual cash is ${(data.cashPercent ?? 0).toFixed(1)}% of your practice portfolio. Keeping cash preserves flexibility but means forgoing other possible uses: that is opportunity cost. Investing adds market risk, and any comparison of inflation or fees needs explicit assumptions. Waiting for better evidence is a valid classroom decision. What trade-off would you record before making a practice decision?`;
  if (intent === "review")
    return data.thesis.trim()
      ? "Compare your recorded reasoning with a later sample close: which observation changed, what uncertainty remains, and would you revise your explanation? Separate decision quality from profit or loss; a favourable outcome does not prove sound reasoning. What new evidence would change your original interpretation?"
      : "There is no reasoning to review yet. Save a thesis or a reason for waiting first. What evidence would you want to revisit at the next sample close?";
  if (intent === "lesson") {
    const kit = MODULE_KITS[data.module];
    const module = MODULES.find((m) => m.n === data.module);
    return `${module?.title ?? "Current lesson"}: ${kit?.slides[0]?.points.join(". ") ?? ""}. Your task: ${module?.mission ?? "Explain your evidence"}. Use fictional sandbox observations and record one uncertainty. What is the difference between an observation and a prediction?`;
  }
  return "I am limited to classroom simulation tutoring. Choose a thesis critique, a virtual diversification check or an explanation of the current lesson below. I cannot analyse real investments, predict prices or provide personal advice.";
}
