import { Blob as NodeBlob, Buffer } from "node:buffer";
import { vi } from "vitest";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { buildTeacherPdf, evidenceReport, feedbackReport } from "@/lib/teacherboard-pdf";
import { initialDemo } from "@/lib/demo-engine";
import { cohortLearners, initialEducation } from "@/lib/education-ecosystem";
import { sampleScoreCard } from "@/lib/student-card";
vi.stubGlobal("Blob", NodeBlob);
const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII="), (c) => c.charCodeAt(0));
describe("branded Teacherboard PDF reports", () => {
 it("preserves evidence values and missing-close honesty", async () => {
  const state = initialDemo(); const cohort = initialEducation().cohorts[0]!; const learners = cohortLearners(cohort, state);
  const card = sampleScoreCard(learners[0]!, learners, state); const report = evidenceReport(card, cohort);
  expect(report.sections[0]?.lines).toContain(`XP earned: ${card.xp}`);
  expect(report.sections[3]?.lines).toContain("No recorded portfolio close available.");
  const blob = await buildTeacherPdf(report, png); expect(blob.type).toBe("application/pdf");
  const doc = await PDFDocument.load(Buffer.from(await blob.arrayBuffer()).toString("base64")); expect(doc.getTitle()).toContain(card.handle); expect(doc.getPageCount()).toBeGreaterThan(0);
 });
 it("keeps feedback sample-only and paginates long notes without losing content", async () => {
  const report = feedbackReport("Class A", "Student01", { evidence: "Exemplary", uncertainty: "Proficient", reflection: "Developing", note: "Review evidence. ".repeat(400) });
  expect(report.status).toContain("NOT AN OFFICIAL GRADE"); expect(report.sections[0]?.lines).toContain("Evidence & comparison: Exemplary");
  const blob = await buildTeacherPdf(report, png); const doc = await PDFDocument.load(Buffer.from(await blob.arrayBuffer()).toString("base64")); expect(doc.getPageCount()).toBeGreaterThan(1);
 });
});
