import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createStudentAccount, readClassRoster } from "@/lib/school-accounts.functions";
import { moveStudent, removeStudentFromClass, resetStudentPassword } from "@/lib/teacherboard.functions";
import { studentAccountSchema } from "@/lib/school-accounts";
import { temporaryPasswordSchema } from "@/lib/teacherboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";

type ClassOption = { id: string; name: string };
const failed = (fallback: string) => (e: unknown) => toast.error(e instanceof Error ? e.message : fallback);

export function StudentAccountForm({ classId }: { classId: string }) {
  const create = useServerFn(createStudentAccount);
  const queryClient = useQueryClient();
  const [created, setCreated] = useState("");
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: create,
    onSuccess: async (result) => {
      setCreated(result.handle);
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["class-roster", classId] }), queryClient.invalidateQueries({ queryKey: ["class-overview", classId] })]);
      toast.success("Student account created. Hand out the temporary password in class.");
    },
    onError: failed("Account creation failed"),
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const parsed = studentAccountSchema.safeParse({ classId, email: String(f.get("email") ?? "").trim(), handle: f.get("handle"), password: f.get("password") });
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Check student details");
    mutation.mutate({ data: parsed.data }, { onSuccess: () => { form.reset(); mutation.reset(); } });
  }
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-background p-5">
      <h3 className="text-lg font-bold">Add a student</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="new-student-email">Student email</Label><Input id="new-student-email" name="email" type="email" required maxLength={254} autoComplete="off" /></div>
        <div className="space-y-1.5"><Label htmlFor="new-student-handle">Display name (handle)</Label><Input id="new-student-handle" name="handle" required maxLength={24} pattern="[A-Za-z0-9_]{2,24}" autoComplete="off" /><p className="text-xs text-muted-foreground">A nickname such as Learner07, not their full name.</p></div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="temporary-password">Temporary password</Label>
        <Input id="temporary-password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
        <p className="text-xs text-muted-foreground">Hand it out privately in class. It will not be shown again. Assigning an email does not verify who owns that mailbox.</p>
      </div>
      <Button disabled={mutation.isPending}>Create student account</Button>
      {created ? <p role="status" className="rounded-lg bg-secondary p-3 text-sm">{created} is ready. A password change is required at first sign-in.</p> : null}
    </form>
  );
}

type Action = { kind: "reset" | "move" | "remove"; id: string; handle: string };

export function ManagedRoster({ classId, classes }: { classId: string; classes: ClassOption[] }) {
  const [page, setPage] = useState(0);
  const [action, setAction] = useState<Action | null>(null);
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(queryOptions({ queryKey: ["class-roster", classId, page], queryFn: () => readClassRoster({ data: { classId, page } }) }));
  const others = classes.filter((c) => c.id !== classId);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h3 className="text-lg font-bold">Class roster · {data.count} {data.count === 1 ? "student" : "students"}</h3>
        <Button variant="outline" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ["class-roster", classId] })}>Refresh roster</Button>
      </div>
      {data.students.length === 0 ? <p className="rounded-xl bg-secondary p-4 text-sm">No students in this class yet. Add the first one above.</p> : (
        <ul className="divide-y rounded-2xl border bg-background px-4">
          {data.students.map((s) => (
            <li key={s.id} className="grid gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">{s.handle}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.must_change_password ? "bg-tone-amber-soft text-tone-amber" : "bg-tone-emerald-soft text-tone-emerald"}`}>{s.must_change_password ? "Password change required" : "Ready"}</span>
                </p>
                <p className="break-all text-sm text-muted-foreground">{s.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setAction({ kind: "reset", id: s.id, handle: s.handle })}>Reset password</Button>
                {others.length ? <Button variant="outline" size="sm" onClick={() => setAction({ kind: "move", id: s.id, handle: s.handle })}>Move class</Button> : null}
                <Button variant="outline" size="sm" onClick={() => setAction({ kind: "remove", id: s.id, handle: s.handle })}>Remove from class</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data.count > 20 ? <div className="flex justify-between"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous students</Button><Button variant="outline" disabled={(page + 1) * 20 >= data.count} onClick={() => setPage(page + 1)}>Next students</Button></div> : null}
      <Dialog open={action !== null} onOpenChange={(open) => { if (!open) setAction(null); }}>
        <DialogContent>{action ? <StudentAction key={`${action.kind}-${action.id}`} action={action} classId={classId} others={others} onDone={() => setAction(null)} /> : null}</DialogContent>
      </Dialog>
    </div>
  );
}

function StudentAction({ action, classId, others, onDone }: { action: Action; classId: string; others: ClassOption[]; onDone: () => void }) {
  const queryClient = useQueryClient();
  const reset = useServerFn(resetStudentPassword);
  const move = useServerFn(moveStudent);
  const remove = useServerFn(removeStudentFromClass);
  const [target, setTarget] = useState(others[0]?.id ?? "");
  const base = { classId, studentId: action.id };
  const mutation = useMutation({
    gcTime: 0,
    mutationFn: async (password: string) => {
      if (action.kind === "reset") return reset({ data: { ...base, password } });
      if (action.kind === "move") return move({ data: { ...base, targetClassId: target } });
      return remove({ data: base });
    },
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["class-roster"] }), queryClient.invalidateQueries({ queryKey: ["class-overview"] })]);
      toast.success(action.kind === "reset" ? `${action.handle} has a new temporary password. Hand it out in class.` : action.kind === "move" ? `${action.handle} moved to ${others.find((c) => c.id === target)?.name ?? "the class"}.` : `${action.handle} removed from this class.`);
      onDone();
    },
    onError: failed("That change could not be saved"),
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (action.kind === "reset" && !temporaryPasswordSchema.safeParse(password).success) return void toast.error("Use at least 8 characters for the temporary password.");
    mutation.mutate(password);
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogTitle>{action.kind === "reset" ? `Reset password for ${action.handle}` : action.kind === "move" ? `Move ${action.handle} to another class` : `Remove ${action.handle} from this class?`}</DialogTitle>
      <DialogDescription>
        {action.kind === "reset" ? "Set a new temporary password and hand it out privately. The student must choose their own password at the next sign-in. It will not be shown again."
          : action.kind === "move" ? "The student keeps their account and all their progress."
          : "The student keeps their account and all their progress, but leaves your class and no longer appears on your Teacherboard. Deleting an account is an administrator matter."}
      </DialogDescription>
      {action.kind === "reset" ? <div className="space-y-1.5"><Label htmlFor="reset-password">New temporary password</Label><Input id="reset-password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></div> : null}
      {action.kind === "move" ? <div className="space-y-1.5"><Label htmlFor="move-class">Move to</Label><Select value={target} onValueChange={setTarget}><SelectTrigger id="move-class"><SelectValue /></SelectTrigger><SelectContent>{others.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div> : null}
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={mutation.isPending}>{action.kind === "reset" ? "Reset password" : action.kind === "move" ? "Move student" : "Remove from class"}</Button>
      </DialogFooter>
    </form>
  );
}
