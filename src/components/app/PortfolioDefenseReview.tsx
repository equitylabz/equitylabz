import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileCheck2 } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { useAccount } from "@/hooks/use-account";
import { readClassDefenses, endorseDefense } from "@/lib/competition.functions";
import { selectedCohort, learnerKey } from "@/lib/education-ecosystem";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function EducationDefenseReview() {
  const { guest } = useDemo();
  return <div className="space-y-6"><SampleDefenseReview />{!guest ? <ApprovedTeacherReview /> : null}</div>;
}
function ApprovedTeacherReview() {
  const account = useAccount();
  return account.roles.includes("teacher") ? <AccountDefenseReview /> : null;
}
export function AccountDefenseReview() {
  const account = useAccount();
  const read = useServerFn(readClassDefenses);
  const endorse = useServerFn(endorseDefense);
  const client = useQueryClient();
  const [inspected, setInspected] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["class-defenses", account.userId], queryFn: () => read() });
  const mutation = useMutation({ mutationFn: (input: { student: string; endorsed: boolean }) => endorse({ data: input }), onSuccess: () => { void client.invalidateQueries({ queryKey: ["class-defenses"] }); toast.success("Internal review endorsement updated"); }, onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't update endorsement") });
  const student = query.data?.find((s) => s.user_id === inspected);
  return <section className="space-y-4 border-t pt-5"><h2 className="flex items-center gap-2 text-xl font-bold"><FileCheck2 className="size-5 text-tone-teal" />Class portfolio defenses</h2><p className="text-xs text-muted-foreground">Account submissions · assigned classes only · most recent 100 shown. Endorsement supports proposed final review, not confirmed JCU admission.</p>
    {query.isPending ? <p role="status" className="text-sm">Loading submissions…</p> : query.isError ? <div role="alert"><p className="text-sm">Class submissions could not be loaded.</p><Button onClick={() => void query.refetch()} variant="outline">Try again</Button></div> : !query.data?.length ? <p className="text-sm text-muted-foreground">No submissions from your assigned classes yet.</p> : <ul className="divide-y">{query.data.map((s) => <li key={s.user_id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold">{s.handle}</p><p className="mt-1 text-xs text-muted-foreground">{s.className} · Submitted {new Date(s.submitted_at).toLocaleDateString("en-AU")}</p></div><Button variant="outline" size="sm" onClick={() => setInspected(s.user_id)}>Review defense</Button></li>)}</ul>}
    <Dialog open={Boolean(student)} onOpenChange={(open) => { if (!open) setInspected(null); }}><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogTitle>{student?.handle ?? "Portfolio defense"}</DialogTitle><DialogDescription>Private class submission · Self-reported simulation evidence</DialogDescription>{student ? <><dl className="grid grid-cols-2 gap-3 text-sm"><div><dt>Core ETFs</dt><dd className="font-bold">{student.strategy.corePercent.toFixed(1)}%</dd></div><div><dt>Diversification</dt><dd className="font-bold">{student.strategy.diversification}/100</dd></div></dl><ul className="space-y-3">{student.evidence.map((e) => <li key={e.id} className="border-l-2 border-tone-teal pl-3 text-sm"><strong>{e.ticker}</strong><p>{e.text}</p></li>)}</ul><p className="whitespace-pre-wrap break-words text-sm leading-7">{student.body}</p><div className="flex items-center justify-between gap-3 border-t pt-4"><Label htmlFor="account-defense-endorse">Endorse for proposed JCU state-final review</Label><Switch id="account-defense-endorse" disabled={mutation.isPending} checked={Boolean(student.endorsed_at)} onCheckedChange={(endorsed) => mutation.mutate({ student: student.user_id, endorsed })} /></div><p className="text-xs text-muted-foreground">Internal educational endorsement only. University partnership and state-final participation are unconfirmed.</p></> : null}</DialogContent></Dialog>
  </section>;
}
function SampleDefenseReview() {
  const { education, setEducation, ready } = useDemo();
  const cohort = selectedCohort(education);
  const key = learnerKey(cohort?.id ?? "coast-10", "simulation");
  const defense = education.defenses[key];
  return <section className="space-y-3 border-t pt-5"><h2 className="flex items-center gap-2 text-xl font-bold"><FileCheck2 className="size-5 text-tone-violet" />Portfolio defense · sample review</h2>{defense ? <><p className="text-sm font-semibold">Your_simulation · Defense submitted</p><p className="text-xs text-muted-foreground">{new Date(defense.at).toLocaleString("en-AU")} · Device-local sample</p><ul className="space-y-2">{defense.evidence.map((e) => <li key={e.id} className="border-l-2 border-tone-teal pl-3 text-sm"><strong>{e.ticker}</strong> · {e.text}</li>)}</ul><p className="whitespace-pre-wrap break-words text-sm leading-7">{defense.body}</p><div className="flex items-center justify-between gap-3 border-t pt-3"><Label htmlFor="sample-defense-endorse">Sample endorsement for proposed final</Label><Switch id="sample-defense-endorse" disabled={!ready} checked={defense.endorsed} onCheckedChange={(endorsed) => setEducation((old) => ({ ...old, defenses: { ...old.defenses, [key]: { ...defense, endorsed } } }))} /></div></> : <p className="text-sm text-muted-foreground">No sample defense submitted in this cohort.</p>}<p className="text-xs text-muted-foreground">Presentation-only review; no real teacher approval, university eligibility or account XP.</p></section>;
}