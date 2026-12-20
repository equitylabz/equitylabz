import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { ownedClass } from "./school-accounts.server";
import { parseWorkspace } from "./classroom-workspace";
import { initialDemo } from "./demo-engine";
import { buildEvidence } from "./tower-steps";
import { towerStatus, type FloorId } from "./equity-tower";
import { closeHoldings, moduleResults, passedModules, type StudentProgress } from "./teacherboard";
import { balancedMasteryScore, simulationMetrics } from "./competition";
import { MODULES } from "./modules";

type Client = SupabaseClient<Database>;
const UNAVAILABLE = "Class records are temporarily unavailable.";
const quotesSchema = z.record(z.string(), z.object({ price: z.number().finite() }));

/** Reads every matching row, a page at a time, until a read comes back empty. */
async function pageAll<T>(read: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  while (rows.length < 50_000) {
    const { data, error } = await read(rows.length, rows.length + 999);
    if (error) throw new Error(UNAVAILABLE);
    if (!data?.length) break;
    rows.push(...data);
  }
  return rows;
}
const latest = (...stamps: (string | null | undefined)[]) =>
  stamps.reduce<string | null>((best, s) => (s && (!best || new Date(s) > new Date(best)) ? s : best), null);

async function latestClose(admin: Client, userId: string) {
  const { data, count, error } = await admin.from("portfolio_daily_closes").select("close_date,equity,cash,quotes,total_profit", { count: "exact" })
    .eq("user_id", userId).order("close_date", { ascending: false }).limit(1);
  if (error) throw new Error(UNAVAILABLE);
  return { close: data?.[0] ?? null, count: count ?? 0 };
}

/** One read for the whole class: progress, portfolio at the last recorded close and lesson totals. */
export async function classOverview(client: Client, userId: string, classId: string) {
  await ownedClass(client, userId, classId);
  const { data: profiles, error } = await client.from("profiles").select("id,handle,xp,must_change_password").eq("class_id", classId).order("handle").order("id").limit(200);
  if (error) throw new Error(UNAVAILABLE);
  const ids = (profiles ?? []).map((p) => p.id);
  if (!ids.length) return { students: [] as StudentProgress[], lessons: moduleResults([]), toReview: 0 };
  const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
  const [awards, reasons, comparisons, moves, reviews, workspaces, defenses, starts, overrides, closes] = await Promise.all([
    pageAll((a, b) => admin.from("xp_awards").select("user_id,award_key,created_at").in("user_id", ids).order("created_at").order("user_id").order("award_key").range(a, b)),
    pageAll((a, b) => admin.from("watchlist_reasons").select("user_id,created_at").in("user_id", ids).order("created_at").order("user_id").order("ticker").range(a, b)),
    pageAll((a, b) => admin.from("company_comparisons").select("user_id,created_at").in("user_id", ids).order("created_at").order("id").range(a, b)),
    pageAll((a, b) => admin.from("price_move_explanations").select("user_id,created_at").in("user_id", ids).order("created_at").order("id").range(a, b)),
    pageAll((a, b) => admin.from("weekly_reviews").select("user_id,created_at").in("user_id", ids).order("created_at").order("user_id").order("week_start").range(a, b)),
    admin.from("classroom_workspaces").select("user_id,state").in("user_id", ids),
    admin.from("portfolio_defenses").select("user_id,submitted_at,endorsed_at").in("user_id", ids),
    admin.from("tower_starting_floors").select("user_id,floor,radar_kept").in("user_id", ids),
    admin.from("tower_overrides").select("kind,gate_key,student_id,class_id").or(`class_id.eq.${classId},student_id.in.(${ids.join(",")})`),
    Promise.all(ids.map((id) => latestClose(admin, id))),
  ]);
  if (workspaces.error || defenses.error || starts.error || overrides.error) throw new Error(UNAVAILABLE);
  const stamps = (rows: { user_id: string; created_at: string }[], id: string) => rows.filter((r) => r.user_id === id).map((r) => r.created_at);
  const keysByStudent: string[][] = [];
  const students: StudentProgress[] = (profiles ?? []).map((p, index) => {
    const mine = awards.filter((a) => a.user_id === p.id);
    const keys = mine.map((a) => a.award_key);
    keysByStudent.push(keys);
    const state = parseWorkspace(workspaces.data?.find((w) => w.user_id === p.id)?.state)?.state ?? initialDemo();
    const defense = defenses.data?.find((d) => d.user_id === p.id);
    const start = starts.data?.find((s) => s.user_id === p.id);
    const recorded = closes[index] ?? { close: null, count: 0 };
    const counts = [reasons, comparisons, moves, reviews].map((rows) => stamps(rows, p.id));
    const status = towerStatus(buildEvidence({
      xp: p.xp, awardKeys: keys,
      watchlistReasons: counts[0]?.length ?? 0, comparisons: counts[1]?.length ?? 0,
      priceMoveExplanations: counts[2]?.length ?? 0, weeklyReviews: counts[3]?.length ?? 0,
      recordedCloses: recorded.count, latestTotalProfit: recorded.close?.total_profit ?? null,
      defenseSubmitted: !!defense,
      startingFloor: start ? { floor: start.floor as FloorId, radarKept: start.radar_kept } : undefined,
      overrides: (overrides.data ?? []).filter((o) => o.student_id === p.id || (o.student_id === null && o.class_id === classId))
        .map((o) => ({ kind: o.kind as "gate" | "radar" | "competition", gateKey: o.gate_key })),
    }, state));
    const quotes = quotesSchema.safeParse(recorded.close?.quotes);
    const valued = recorded.close ? closeHoldings(state.holdings, quotes.success ? quotes.data : {}, recorded.close.equity) : null;
    const modules = passedModules(keys);
    const metrics = simulationMetrics(state);
    return {
      id: p.id, handle: p.handle, floor: status.floor.id, floorName: status.floor.name, xp: p.xp,
      modulesPassed: modules.length, modules,
      completedOn: modules.length === MODULES.length ? latest(...mine.filter((a) => a.award_key.startsWith("lesson:")).map((a) => a.created_at)) : null,
      score: { total: balancedMasteryScore(metrics.riskReturn, metrics.diversification, metrics.mastery).total,
        riskReturn: metrics.riskReturn, diversification: metrics.diversification, mastery: metrics.mastery },
      theses: metrics.theses,
      defense: defense?.endorsed_at ? "endorsed" : defense ? "submitted" : "none",
      lastActive: latest(...mine.map((a) => a.created_at), ...counts.flat(), defense?.submitted_at),
      mustChangePassword: p.must_change_password,
      portfolio: recorded.close && valued
        ? { closeDate: recorded.close.close_date, value: recorded.close.equity, cash: recorded.close.cash, etfPercent: valued.etfPercent, holdings: valued.rows.length }
        : null,
    };
  });
  return { students, lessons: moduleResults(keysByStudent), toReview: (defenses.data ?? []).filter((d) => !d.endorsed_at).length };
}

/** The student must sit in a class this teacher owns; only plain student accounts can be managed. */
async function classStudent(client: Client, userId: string, classId: string, studentId: string) {
  await ownedClass(client, userId, classId);
  const { data, error } = await client.from("profiles").select("id,handle").eq("id", studentId).eq("class_id", classId).maybeSingle();
  if (error) throw new Error(UNAVAILABLE);
  if (!data) throw new Error("This student is not in your class.");
  return data;
}
async function manageableStudent(client: Client, userId: string, classId: string, studentId: string) {
  const student = await classStudent(client, userId, classId, studentId);
  const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
  const { data: roles, error } = await admin.from("user_roles").select("role").eq("user_id", studentId);
  if (error) throw new Error(UNAVAILABLE);
  if (!roles?.length || roles.some((r) => r.role !== "student")) throw new Error("Only student accounts can be managed here.");
  return { student, admin };
}

export async function studentPortfolio(client: Client, userId: string, classId: string, studentId: string) {
  const student = await classStudent(client, userId, classId, studentId);
  const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
  const [workspace, recorded, reasons, reviews] = await Promise.all([
    admin.from("classroom_workspaces").select("state").eq("user_id", studentId).maybeSingle(),
    latestClose(admin, studentId),
    admin.from("watchlist_reasons").select("ticker,reason").eq("user_id", studentId).order("updated_at", { ascending: false }).limit(30),
    admin.from("weekly_reviews").select("week_start,review,thesis_update").eq("user_id", studentId).order("week_start", { ascending: false }).limit(12),
  ]);
  if (workspace.error || reasons.error || reviews.error) throw new Error(UNAVAILABLE);
  const state = parseWorkspace(workspace.data?.state)?.state ?? initialDemo();
  const quotes = quotesSchema.safeParse(recorded.close?.quotes);
  const valued = closeHoldings(state.holdings, quotes.success ? quotes.data : {}, recorded.close?.equity ?? 0);
  return {
    handle: student.handle,
    close: recorded.close ? { date: recorded.close.close_date, value: recorded.close.equity, cash: recorded.close.cash, etfPercent: valued.etfPercent } : null,
    cash: state.cash,
    holdings: valued.rows,
    trades: state.orders.filter((o) => o.status === "filled").slice(-40).reverse()
      .map((o) => ({ id: o.id, code: o.code, side: o.side, quantity: o.quantity, price: o.fillPrice ?? null, thesis: o.thesis, review: o.review ?? "" })),
    reasons: reasons.data ?? [],
    reviews: reviews.data ?? [],
  };
}

export async function resetStudentPassword(client: Client, userId: string, input: { classId: string; studentId: string; password: string }) {
  const { student, admin } = await manageableStudent(client, userId, input.classId, input.studentId);
  const { error } = await admin.auth.admin.updateUserById(input.studentId, { password: input.password });
  if (error?.code === "weak_password") throw new Error("That temporary password is too easy to guess. Choose a less common one.");
  if (error) throw new Error("The password could not be reset. Check the password requirements and try again.");
  const { error: flagError } = await admin.from("profiles").update({ must_change_password: true }).eq("id", input.studentId);
  if (flagError) throw new Error("The password was reset, but the change-at-sign-in step could not be set. Reset it again.");
  return { handle: student.handle };
}
export async function moveStudent(client: Client, userId: string, input: { classId: string; studentId: string; targetClassId: string }) {
  await ownedClass(client, userId, input.targetClassId);
  const { student, admin } = await manageableStudent(client, userId, input.classId, input.studentId);
  const { error } = await admin.from("profiles").update({ class_id: input.targetClassId }).eq("id", input.studentId);
  if (error) throw new Error("The student could not be moved. Please try again.");
  return { handle: student.handle };
}
export async function removeStudentFromClass(client: Client, userId: string, input: { classId: string; studentId: string }) {
  const { student, admin } = await manageableStudent(client, userId, input.classId, input.studentId);
  const { error } = await admin.from("profiles").update({ class_id: null }).eq("id", input.studentId);
  if (error) throw new Error("The student could not be removed. Please try again.");
  return { handle: student.handle };
}
