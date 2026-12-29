import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StructuredRubric } from "@/components/app/StructuredRubric";
import { StudentScoreCard } from "@/components/app/StudentScoreCard";
import { initialDemo } from "@/lib/demo-engine";
import { cohortLearners, initialEducation } from "@/lib/education-ecosystem";
import { sampleScoreCard } from "@/lib/student-card";
import { sampleFeedbackCsv } from "@/lib/sample-feedback";

vi.mock("@/components/app/useTeacherPdf", () => ({ useTeacherPdf: () => ({ blob: new Blob(["pdf"], { type: "application/pdf" }) }) }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a href="/auth">{children}</a> }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("Teacherboard rubric and evidence access", () => {
  it("lets guests explore the rubric but never download feedback", () => {
    render(<StructuredRubric className="Sample class" handle="River07" guest />);
    fireEvent.change(screen.getByLabelText("Teacher feedback · sample"), { target: { value: "Compare another close." } });
    expect(screen.getByRole("button", { name: "Download sample feedback" })).toBeDisabled();
    expect(screen.getByLabelText("Teacher feedback · sample")).toHaveValue("Compare another close.");
  });
  it("blocks evidence downloads on a guest sample score card", () => {
    const state = initialDemo();
    const cohort = initialEducation().cohorts[0]!;
    const learners = cohortLearners(cohort, state);
    render(<StudentScoreCard guest card={sampleScoreCard(learners[0]!, learners, state)} classInfo={cohort} />);
    expect(screen.getByRole("button", { name: "Download evidence (PDF)" })).toBeDisabled();
  });
  it("downloads the signed-in teacher's current feedback without saving a grade", () => {
    let filename = "";
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { filename = this.download; });
    const createObjectURL = vi.fn(() => "blob:feedback");
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL: vi.fn() });
    render(<StructuredRubric className="Class A" handle="Student01" />);
    fireEvent.change(screen.getByLabelText("Teacher feedback · sample"), { target: { value: "Compare two observations." } });
    fireEvent.click(screen.getByRole("button", { name: "Download sample feedback" }));
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(filename).toBe("Equitylabz-sample-feedback-Student01.pdf");
  });
  it("retains signed-in evidence download access", () => {
    const state = initialDemo();
    const cohort = initialEducation().cohorts[0]!;
    const learners = cohortLearners(cohort, state);
    render(<StudentScoreCard card={sampleScoreCard(learners[0]!, learners, state)} classInfo={cohort} />);
    expect(screen.getByRole("button", { name: "Download evidence (PDF)" })).toBeEnabled();
  });
  it("exports the entered levels and note with explicit sample status and safe CSV cells", () => {
    const csv = sampleFeedbackCsv("Class A", "Student01", { evidence: "Exemplary", uncertainty: "Proficient", reflection: "Developing", note: '=SUM(1,2)\n"Review"' });
    expect(csv).toContain('"Exemplary","Proficient","Developing"');
    expect(csv).toContain('"\'=SUM(1,2)\n""Review"""');
    expect(csv).toContain("not an official grade or school record");
  });
});