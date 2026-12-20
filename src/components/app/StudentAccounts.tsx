import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createStudentAccount, readClassRoster } from "@/lib/school-accounts.functions";
import { studentAccountSchema } from "@/lib/school-accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BentoIcon } from "./BrandIcons";
export function StudentAccounts({classes}:{classes:{id:string;name:string}[]}){
  const [chosen,setChosen]=useState("");const classId=classes.some((c)=>c.id===chosen)?chosen:classes[0]?.id??"";
  return <section className="mt-8 space-y-5 border-t pt-6"><div className="flex items-center gap-3"><BentoIcon kind="learn" className="size-16"/><div><h2 className="text-xl font-bold">Student accounts</h2><p className="mt-1 text-sm text-muted-foreground">Assign an email and temporary password. Students choose a private password at first sign-in.</p></div></div>
  {!classes.length?<p className="rounded-xl bg-secondary p-4 text-sm">Create a class above before adding students.</p>:<><Label htmlFor="student-class">Class</Label><Select value={classId} onValueChange={setChosen}><SelectTrigger id="student-class"><SelectValue/></SelectTrigger><SelectContent>{classes.map((c)=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select><StudentAccountForm key={classId} classId={classId}/><Roster key={`${classId}-roster`} classId={classId}/></>}
  </section>;
}
function StudentAccountForm({classId}:{classId:string}){
  const create=useServerFn(createStudentAccount);const queryClient=useQueryClient();const [created,setCreated]=useState("");
  const mutation=useMutation({gcTime:0,mutationFn:create,onSuccess:async(result)=>{setCreated(result.handle);await queryClient.invalidateQueries({queryKey:["class-roster",classId]});toast.success("Student account created. Hand out the temporary password in class.");},onError:(e)=>toast.error(e instanceof Error?e.message:"Account creation failed")});
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const parsed=studentAccountSchema.safeParse({classId,email:String(f.get("email")??"").trim(),handle:f.get("handle"),password:f.get("password")});if(!parsed.success){toast.error(parsed.error.issues[0]?.message??"Check student details");return;}mutation.mutate({data:parsed.data},{onSuccess:()=>{form.reset();mutation.reset();}});}
  return <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5"><h3 className="font-semibold">Add a student</h3><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="new-student-email">Student email</Label><Input id="new-student-email" name="email" type="email" required maxLength={254} autoComplete="off"/></div><div className="space-y-1.5"><Label htmlFor="new-student-handle">Pseudonymous handle</Label><Input id="new-student-handle" name="handle" required maxLength={24} pattern="[A-Za-z0-9_]{2,24}" autoComplete="off"/></div></div><div className="space-y-1.5"><Label htmlFor="temporary-password">Temporary password</Label><Input id="temporary-password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password"/><p className="text-xs text-muted-foreground">Hand it out privately in class. It will not be shown again. Assigning an email does not verify who owns that mailbox.</p></div><Button disabled={mutation.isPending}>Create student account</Button>{created?<p role="status" className="rounded-lg bg-secondary p-3 text-sm">{created} is ready. A password change is required at first sign-in.</p>:null}</form>;
}
function Roster({classId}:{classId:string}){
  const [page,setPage]=useState(0);const queryClient=useQueryClient();const {data}=useSuspenseQuery(queryOptions({queryKey:["class-roster",classId,page],queryFn:()=>readClassRoster({data:{classId,page}})}));
  return <div className="space-y-3"><div className="flex items-center justify-between"><h3 className="font-semibold">Class roster · {data.count} students</h3><Button variant="outline" size="sm" onClick={()=>queryClient.invalidateQueries({queryKey:["class-roster",classId]})}>Refresh roster</Button></div>{data.students.length===0?<p className="text-sm text-muted-foreground">No students assigned yet.</p>:<ul className="divide-y rounded-xl border bg-card px-4">{data.students.map((s)=><li key={s.id} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><p className="font-semibold">{s.handle}</p><p className="break-all text-sm text-muted-foreground">{s.email}</p></div><span className="h-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{s.must_change_password?"Password change required":"Ready"}</span></li>)}</ul>}<div className="flex justify-between"><Button variant="outline" disabled={page===0} onClick={()=>setPage(page-1)}>Previous students</Button><Button variant="outline" disabled={(page+1)*20>=data.count} onClick={()=>setPage(page+1)}>Next students</Button></div></div>;
}
