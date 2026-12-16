import { z } from "zod";
import type { DemoState } from "@/lib/demo-engine";
import { educationSchema, initialEducation, type EducationState } from "@/lib/education-ecosystem";

/**
 * The one saved classroom workspace shape.
 *
 * Both the browser reader (DemoProvider) and the nightly close route validate a
 * stored workspace through this schema, so a state written by one is always
 * readable by the other.
 */
export const savedSchema = z.object({
  education: educationSchema.default(initialEducation),
  pulseDays: z
    .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .max(366)
    .default([]),
  day: z.number().int().min(0).max(1000),
  cash: z.number().finite().min(0),
  holdings: z.record(z.string(), z.number().int().nonnegative()),
  watchlist: z.array(z.string()),
  scores: z.record(z.string(), z.number().int().min(0).max(3)),
  reflections: z.record(z.string(), z.string()),
  // The closing session already applied to this workspace, e.g. "Tue 8 Dec 2026".
  // Empty means no auto-close has run yet.
  lastCloseDate: z.string().min(1).max(40).default(""),
  orders: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      quantity: z.number().int().positive(),
      side: z.enum(["buy", "sell"]),
      thesis: z.string(),
      quadrant: z.string(),
      placedDay: z.number().int(),
      status: z.enum(["pending", "filled", "rejected", "cancelled"]),
      fillPrice: z.number().optional(),
      filledDay: z.number().int().optional(),
      reason: z.string().optional(),
      review: z.string().max(1000).optional(),
      radar: z
        .object({
          day: z.number().int(),
          price: z.number().finite(),
          change: z.number().finite(),
          volume: z.number().finite(),
          sector: z.string(),
          sectorChange: z.number().finite(),
          marketChange: z.number().finite(),
          evidence: z.array(z.string()),
        })
        .optional(),
    }),
  ),
});

export function parseWorkspace(
  raw: unknown,
): { state: DemoState; education: EducationState } | null {
  const parsed = savedSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { education, lastCloseDate, ...savedDemo } = parsed.data;
  // Explicitly construct optional properties for exactOptionalPropertyTypes.
  return {
    education,
    state: {
      ...savedDemo,
      ...(lastCloseDate ? { lastCloseDate } : {}),
      orders: parsed.data.orders.map(({ fillPrice, filledDay, reason, radar, review, ...order }) => ({
        ...order,
        ...(fillPrice === undefined ? {} : { fillPrice }),
        ...(filledDay === undefined ? {} : { filledDay }),
        ...(reason === undefined ? {} : { reason }),
        ...(radar === undefined ? {} : { radar }),
        ...(review === undefined ? {} : { review }),
      })),
    },
  };
}
