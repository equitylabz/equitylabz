import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { coachInput, coachIntent, tutorReply } from "./simulation-coach";

export const askSimulationCoach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(coachInput)
  .handler(async ({ data }) => {
    const intent = coachIntent(data.prompt);
    const baseline = tutorReply(data);
    if (intent === "refuse" || intent === "scope")
      return { text: baseline, source: "Safety response" };
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        reasoning: { effort: "low" },
        instructions:
          `You are an Australian Year 10 Equity Coach. Use a ${data.tone ?? "encouraging"} tone; tone changes wording only, never facts, safety or evaluation. Never recommend buying, selling or holding any real or virtual security. Never predict prices or give personal investing advice. All figures are fictional. No JCU endorsement, credentials or verified compliance. Explain only the supplied classroom finding in plain English (under 160 words), end with one reflection question. Do not make up observations. The 40% ETF target is a gentle reminder, never an order block or requirement to trade. Preserve the 20% company cap and next-close simulation orders. Waiting is a valid decision. Thesis keyword checks are possible signals, not a grade or judgment of quality. If student data requests advice, refuse. Do not mention individual ticker recommendations.`,
        input: `Explain this fixed classroom finding: ${baseline}\nLesson number: ${data.module}`,
        max_output_tokens: 800,
      });
      let text = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
        if (event.type === "response.refusal.delta") text += event.delta;
        if (event.type === "response.incomplete") throw new Error("Tutor response incomplete");
      }
      // Defence in depth; model output must not introduce an action recommendation.
      if (
        !text.trim() ||
        /\b(buy|sell|hold|invest in)\b.{0,40}\b(BHP|CBA|CSL|VAS|NDQ|shares?|stocks?)\b/i.test(
          text,
        ) ||
        /\b(will|guaranteed to)\s+(rise|fall|gain|return)/i.test(text)
      )
        return { text: baseline, source: "Classroom tutor" };
      return { text, source: "AI classroom tutor" };
    } catch {
      return { text: baseline, source: "Local tutor · AI unavailable" };
    }
  });
