import { z } from "zod";

export const DEFENSE_XP = 150;
export const wordCount = (text: string) => text.trim() ? text.trim().split(/\s+/u).length : 0;
export const defenseEvidenceSchema = z.object({ id: z.string().min(1).max(100), ticker: z.string().min(1).max(12), text: z.string().min(20).max(2000) });
export const defenseStrategySchema = z.object({ corePercent: z.number().finite().min(0).max(100), diversification: z.number().finite().min(0).max(100), mastery: z.number().finite().min(0).max(100), completed: z.number().int().min(0).max(10) });
export const defenseInputSchema = z.object({
  body: z.string().max(15000).refine((body) => wordCount(body) >= 150 && wordCount(body) <= 300, "Write 150–300 words."),
  evidence: z.array(defenseEvidenceSchema).min(1).max(3).refine((items) => new Set(items.map((i) => i.id)).size === items.length, "Choose distinct theses."),
  strategy: defenseStrategySchema,
});
export type DefenseInput = z.infer<typeof defenseInputSchema>;
export const defenseRecordSchema = z.object({
  user_id: z.string(), class_id: z.string().nullable(), body: z.string(),
  evidence: z.array(defenseEvidenceSchema), strategy: defenseStrategySchema,
  submitted_at: z.string(), endorsed_at: z.string().nullable(), endorsed_by: z.string().nullable(),
});
export type DefenseRecord = z.infer<typeof defenseRecordSchema>;
export const sampleDefenseSchema = z.object({ ...defenseInputSchema.shape, at: z.string().datetime(), endorsed: z.boolean().default(false) });
export type SampleDefense = z.infer<typeof sampleDefenseSchema>;
/** Submissions are immutable; repeat clicks never replace a locked record. */
export function lockSampleDefense(existing: SampleDefense | undefined, input: DefenseInput, at: string): SampleDefense {
  return existing ?? sampleDefenseSchema.parse({ ...defenseInputSchema.parse(input), at, endorsed: false });
}