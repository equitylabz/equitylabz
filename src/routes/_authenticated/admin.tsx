import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, CheckCircle2, Clock3 } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { readTeacherRequests, reviewTeacherRequest } from "@/lib/school-accounts.functions";
import { pageHead } from "@/lib/head";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
const requestsQuery=(page:number,status:"pending"|"approved"|"history")=>queryOptions({queryKey:["teacher-requests",page,status],queryFn:()=>readTeacherRequests({data:{page,status}})});
export const Route=createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  validateSearch:(s:Record<string,unknown>):{tab?:string;page?:number}=>({...typeof s["tab"]==="string"?{tab:s["tab"]}:{},...typeof s["page"]==="number"?{page:s["page"]}:{}}),
  head:()=>pageHead("Administration","Review teacher access requests and school account approvals."),
  component:AdminPage,
});
function AdminPage(){const account=useAccount();return account.roles.includes("admin")?<AdminConsole/>:<section className="rounded-3xl border bg-card p-8"><h1 className="text-2xl font-bold">Administrator access required</h1><p className="mt-3 text-muted-foreground">This console is available only to the appointed administrator.</p></section>;}
function AdminConsole(){
  const search=Route.useSearch();const navigate=Route.useNavigate();const page=Math.max(0,Math.floor(search.page??0));const tab=search.tab==="approved"?"approved":search.tab==="history"?"history":"pending";
  return <div className="space-y-6"><header className="flex items-center gap-4 rounded-3xl border bg-card p-6 shadow-card"><img src={WATCHLIST_ICONS["rules"]} alt="" width={96} height={96} fetchPriority="high" className="size-20 shrink-0 rounded-2xl object-contain sm:size-24"/><div><p className="text-xs font-semibold uppercase tracking-wider text-tone-violet">School-managed access</p><h1 className="mt-1 text-3xl font-bold">Administration</h1><p className="mt-2 text-sm text-muted-foreground">Review teachers before they can create classrooms or student accounts.</p></div></header>
  <Tabs value={tab} onValueChange={(tab)=>navigate({search:{tab,page:0}})}><TabsList className="grid h-auto w-full grid-cols-3"><TabsTrigger value="pending" className="whitespace-normal py-3">Pending requests</TabsTrigger><TabsTrigger value="approved" className="whitespace-normal py-3">Approved teachers</TabsTrigger><TabsTrigger value="history" className="whitespace-normal py-3">Decision history</TabsTrigger></TabsList></Tabs>
  <RequestList key={`${tab}-${page}`} page={page} tab={tab}/><p className="flex gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0"/>Approval controls teacher access. It does not verify a compliance certification or school endorsement.</p></div>;
}
function RequestList({page,tab}:{page:number;tab:"pending"|"approved"|"history"}){
  const {data}=useSuspenseQuery(requestsQuery(page,tab));const queryClient=useQueryClient();const navigate=Route.useNavigate();const review=useServerFn(reviewTeacherRequest);const [confirm,setConfirm]=useState<{id:string;approve:boolean}|null>(null);
  const mutation=useMutation({mutationFn:review,onSuccess:async(result)=>{setConfirm(null);await queryClient.invalidateQueries({queryKey:["teacher-requests"]});toast.success(!result.decided?"This request has already been reviewed.":result.emailSent?"Approved. Account-setup email sent.":"Decision saved. Check setup status if approving.");},onError:(e)=>{setConfirm(null);queryClient.invalidateQueries({queryKey:["teacher-requests"]});toast.error(e instanceof Error?e.message:"Decision failed");}});
  return <section className="space-y-4" aria-label="Teacher access requests"><div className="flex items-center justify-between"><p className="font-semibold">{data.count} {tab==="pending"?"pending requests":tab==="approved"?"approved teachers":"recorded decisions"}</p><Button variant="outline" size="sm" onClick={()=>queryClient.invalidateQueries({queryKey:["teacher-requests"]})}>Refresh</Button></div>
  {data.requests.length===0?<div className="rounded-3xl border bg-card p-8 text-center"><CheckCircle2 className="mx-auto mb-3 size-10 text-tone-emerald"/><p className="font-semibold">{tab==="pending"?"No pending teacher requests":"No records to show"}</p></div>:data.requests.map((r)=><article key={r.id} className="space-y-4 rounded-2xl border bg-card p-5 shadow-card"><div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><h2 className="text-lg font-semibold">{r.handle}</h2><p className="break-all text-sm">{r.email}</p><p className="mt-1 text-sm text-muted-foreground">{r.school_name||"School name not supplied"}</p></div><span className="h-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold capitalize">{r.status}</span></div>
  <p className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-4"/>Requested {new Date(r.created_at).toLocaleDateString("en-AU")}</p>
  {r.reviewed_at?<p className="text-xs text-muted-foreground">Decision recorded {new Date(r.reviewed_at).toLocaleString("en-AU")} · Administrator {r.reviewed_by?.slice(0,8)??"not recorded"}</p>:null}
  {r.status==="approved"?<p className="text-sm">Account setup: {r.setup_status==="sent"?"Email sent — delivery not confirmed":r.setup_status==="failed"?"Email not sent — retry available":r.setup_status}</p>:null}
  {(r.status==="pending" || (r.status==="provisioning" && Date.now()-new Date(r.reviewed_at??r.created_at).getTime()>15*60*1000))?(confirm?.id===r.id?<div className="space-y-3 rounded-xl border bg-secondary p-4"><p className="text-sm font-semibold">{confirm.approve?"Approve this teacher and send account setup?":"Decline this teacher request?"}</p><div className="flex gap-2"><Button disabled={mutation.isPending} onClick={()=>mutation.mutate({data:{id:r.id,approve:confirm.approve}})}>{confirm.approve?"Confirm approval":"Confirm decline"}</Button><Button variant="outline" onClick={()=>setConfirm(null)} disabled={mutation.isPending}>Cancel</Button></div></div>:<div className="flex gap-3"><Button disabled={mutation.isPending} onClick={()=>setConfirm({id:r.id,approve:true})}>Approve</Button><Button variant="outline" disabled={mutation.isPending} onClick={()=>setConfirm({id:r.id,approve:false})}>Decline</Button></div>):null}
  {r.status==="approved"&&r.setup_status==="failed"?<Button variant="outline" disabled={mutation.isPending} onClick={()=>mutation.mutate({data:{id:r.id,approve:true,retry:true}})}>Retry setup email</Button>:null}
  </article>)}<div className="flex items-center justify-between"><Button variant="outline" disabled={page===0} onClick={()=>navigate({search:{tab,page:page-1}})}>Previous</Button><span className="text-sm">Page {page+1}</span><Button variant="outline" disabled={(page+1)*20>=data.count} onClick={()=>navigate({search:{tab,page:page+1}})}>Next</Button></div></section>;
}
