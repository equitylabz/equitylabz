import type { Feedback } from "./education-ecosystem";

export type RubricDraft = Omit<Feedback, "at">;
export const CRITERION_LABELS = { evidence: "Evidence & comparison", uncertainty: "Risk & uncertainty", reflection: "Reflection & revision" };
export const RUBRIC_CODES = { evidence: "AC9HE9S02", uncertainty: "AC9HE9K05", reflection: "AC9HE10S04" };
const cell = (value: string) => `"${value.replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""')}"`;

/** An explicit sample export, never a saved grade or recognised assessment. */
export function sampleFeedbackCsv(className: string, handle: string, draft: RubricDraft) {
  return [
    ["Record type", "Class", "Learner handle", "Evidence & comparison", "Risk & uncertainty", "Reflection & revision", "Teacher feedback", "Status"],
    ["Sample rubric feedback", className, handle, draft.evidence, draft.uncertainty, draft.reflection, draft.note, "Draft criteria — not an official grade or school record"],
  ].map((row) => row.map(cell).join(",")).join("\r\n");
}