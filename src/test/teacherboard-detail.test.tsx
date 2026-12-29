import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { Teacherboard } from "@/components/app/Teacherboard";
import type { StudentProgress } from "@/lib/teacherboard";

vi.mock("@/components/app/useTeacherPdf", () => ({ useTeacherPdf: () => ({ blob: new Blob(["pdf"]) }) }));
vi.mock("@/hooks/use-account", () => ({ useAccount: () => ({ userId: "teacher", roles: ["teacher"] }) }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/teacherboard.functions", () => ({ readClassOverview: vi.fn(), readStudentPortfolio: vi.fn() }));
vi.mock("@/components/app/StudentAccounts", () => ({ ManagedRoster: () => null, StudentAccountForm: () => null }));
vi.mock("@/components/app/PortfolioDefenseReview", () => ({ AccountDefenseReview: () => null }));
vi.mock("@/components/app/ModuleKit", () => ({ ModuleKit: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
afterEach(cleanup);

it("signed-in Teacherboard student detail includes the same rubric with feedback and evidence downloads enabled", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const classInfo = { id: "class-a", name: "Class A", code: "123456", year_band: "Y9-10" };
  const student: StudentProgress = { id: "student-a", handle: "Student01", floor: 1, floorName: "Junior Cadet", xp: 0, modulesPassed: 0, lastActive: null, mustChangePassword: false, portfolio: null, modules: [], completedOn: null, score: { total: 0, riskReturn: 0, diversification: 0, mastery: 0 }, theses: 0, defense: "none" };
  client.setQueryData(["my-classes", "teacher"], [classInfo]);
  client.setQueryData(["class-overview", "class-a"], { students: [student], toReview: 0, lessons: [] });
  client.setQueryData(["student-portfolio", "class-a", "student-a"], { handle: "Student01", cash: 10000, close: null, holdings: [], trades: [], reasons: [], reviews: [] });
  render(<QueryClientProvider client={client}><Teacherboard tab="class" chosenClass="class-a" /></QueryClientProvider>);
  fireEvent.click(screen.getByRole("button", { name: /Student01/ }));
  expect(await screen.findByRole("region", { name: "Structured rubric" })).toBeVisible();
  expect(screen.getByRole("combobox", { name: "Evidence & comparison" })).toBeVisible();
  expect(screen.getByRole("combobox", { name: "Risk & uncertainty" })).toBeVisible();
  expect(screen.getByRole("combobox", { name: "Reflection & revision" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Download sample feedback" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Download evidence (PDF)" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "Save sample feedback" })).toBeNull();
  client.clear();
});