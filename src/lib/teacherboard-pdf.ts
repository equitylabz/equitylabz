import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import logoAsset from "@/assets/equitylabz-logo-transparent.png.asset.json";
import type { ScoreCard } from "./student-card";
import { CRITERION_LABELS, type RubricDraft } from "./sample-feedback";

export type ReportSection = { title: string; lines: string[] };
export type TeacherReport = { title: string; handle: string; className: string; status: string; sections: ReportSection[] };
export function evidenceReport(card: ScoreCard, classInfo: { name: string; code: string }): TeacherReport {
  return { title: "Evidence summary", handle: card.handle, className: classInfo.name,
    status: card.sample ? "FICTIONAL CLASSROOM SAMPLE" : "SIMULATION LEARNING EVIDENCE",
    sections: [
      { title: "Learning snapshot", lines: [`Class code: ${classInfo.code}`, `Equity Tower: ${card.floor ? `Floor ${card.floor.id} - ${card.floor.name}` : "Practice progress"}`, `XP earned: ${card.xp}`, `Modules passed: ${card.modulesPassed} / 10`, `Trade reasons written: ${card.theses}`] },
      { title: "Module completion", lines: card.modules.map((m) => `${m.position}. ${m.title} - ${m.passed ? "Passed" : "Not yet passed"}`) },
      { title: "Balanced Mastery", lines: [`Balanced score: ${card.score.total.toFixed(1)} / 100`, `Risk-adjusted return: ${card.score.riskReturn.toFixed(1)} / 100`, `Diversification: ${card.score.diversification.toFixed(1)} / 100`, `Mastery checks: ${card.score.mastery.toFixed(1)} / 100`, `Class rank: ${card.rank ? `${card.rank.place} of ${card.rank.of}` : "Not ranked yet"}`] },
      { title: "Recorded portfolio & completion", lines: [card.portfolio ? `Last recorded close: ${card.portfolio.closeDate} | Value: A$${card.portfolio.value.toFixed(2)} | ETFs: ${card.portfolio.etfPercent.toFixed(1)}%` : "No recorded portfolio close available.", `Completion certificate: ${card.certificate.earned ? "Earned" : "Not yet earned"}`, `Certificate date: ${card.certificate.date ?? "Not recorded"}`, `Portfolio defense: ${card.defense}`] },
      { title: "About this record", lines: ["Equitylabz practice simulation evidence, not a financial qualification or university credential. Proposed partner recognition is unconfirmed."] },
    ] };
}
export function feedbackReport(className: string, handle: string, draft: RubricDraft): TeacherReport {
  return { title: "Sample feedback", handle, className, status: "SAMPLE ONLY - NOT AN OFFICIAL GRADE", sections: [
    { title: "Structured rubric", lines: ["Draft criteria, not an official grading standard.", ...(["evidence", "uncertainty", "reflection"] as const).map((key) => `${CRITERION_LABELS[key]}: ${draft[key]}`)] },
    { title: "Teacher feedback", lines: [draft.note.trim() || "No feedback note entered."] },
    { title: "Level guide", lines: ["Emerging: identifies an observation.", "Developing: offers a partial explanation.", "Proficient: compares evidence and acknowledges limits.", "Exemplary: evaluates counter-evidence and revises reasoning."] },
    { title: "About this sample", lines: ["Downloading does not save a school grade or update student progress. ACARA v9 inquiry, analysis and evaluation / QCAA reasoning: draft mapping only."] },
  ] };
}

/** Uses the existing brand image; WebP is converted locally, with no student data uploaded. */
export async function reportLogo() {
  const image = new Image(); image.crossOrigin = "anonymous"; image.src = logoAsset.url;
  await image.decode();
  const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d"); if (!context) throw new Error("Logo unavailable");
  context.drawImage(image, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(new Error("Logo unavailable")), "image/png"));
  return new Uint8Array(await blob.arrayBuffer());
}
const clean = (text: string) => text.replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7e\n]/g, "?");
export async function buildTeacherPdf(report: TeacherReport, logoBytes: Uint8Array) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Equitylabz - ${report.title} - ${report.handle}`); doc.setAuthor("Equitylabz");
  const regular = await doc.embedFont(StandardFonts.Helvetica); const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logo = await doc.embedPng(logoBytes);
  const navy = rgb(.08, .07, .2), purple = rgb(.33, .22, .65), green = rgb(.03, .45, .32), ink = rgb(.18, .22, .3);
  let page = doc.addPage([595.28, 841.89]); let y = 0;
  function start() {
    page.drawRectangle({ x: 0, y: 706, width: 596, height: 136, color: navy });
    page.drawImage(logo, { x: 459, y: 739, width: 78, height: 78 });
    page.drawText("EQUITYLABZ", { x: 44, y: 800, font: bold, size: 13, color: rgb(.45, .93, .73) });
    page.drawText("Equity & Market Literacy Simulation", { x: 44, y: 779, font: regular, size: 11, color: rgb(1, 1, 1) });
    page.drawText(report.title, { x: 44, y: 741, font: bold, size: 26, color: rgb(1, 1, 1) });
    y = 680;
  }
  function room(height: number) { if (y - height < 66) { page = doc.addPage([595.28, 841.89]); start(); } }
  function text(value: string, size = 11, strong = false) {
    const font = strong ? bold : regular;
    for (const paragraph of clean(value).split("\n")) {
      let line = "";
      // Split oversized words too, so handles and unbroken notes cannot escape the margins.
      const words = paragraph.split(/\s+/).flatMap((word) => word.match(/.{1,60}/g) ?? [""]);
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) > 505 && line) { room(17); page.drawText(line, { x: 44, y, font, size, color: ink }); y -= 17; line = word; } else line = next;
      }
      room(17); if (line) page.drawText(line, { x: 44, y, font, size, color: ink }); y -= 17;
    }
  }
  start(); text(`Learner: ${report.handle}`, 13, true); text(`Class: ${report.className}`); text(`Generated: ${new Date().toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane" })}`);
  text(report.status, 10, true); y -= 12;
  for (const section of report.sections) {
    room(66); page.drawRectangle({ x: 44, y: y - 8, width: 507, height: 29, color: rgb(.94, .93, .98) });
    page.drawText(section.title, { x: 54, y: y + 1, font: bold, size: 12, color: purple }); y -= 31;
    for (const line of section.lines) text(line);
    y -= 19;
  }
  doc.getPages().forEach((p, index, all) => {
    p.drawLine({ start: { x: 44, y: 48 }, end: { x: 551, y: 48 }, thickness: 1, color: green });
    p.drawText(`Equitylabz | Classroom simulation | ${index + 1} / ${all.length}`, { x: 44, y: 31, font: regular, size: 9, color: ink });
  });
  const bytes = await doc.save(); return new Blob([new Uint8Array(bytes).buffer], { type: "application/pdf" });
}
export async function deliverPdf(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: "application/pdf" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; } catch (error) { if ((error as DOMException).name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
