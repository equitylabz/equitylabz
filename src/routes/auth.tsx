import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LockKeyhole, School, FlaskConical } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { accountQuery } from "@/hooks/use-account";
import { AuthCard } from "@/components/app/AuthCard";
import { BentoIcon } from "@/components/app/BrandIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requestTeacherAccess } from "@/lib/school-accounts.functions";
import { teacherRequestSchema } from "@/lib/school-accounts";
import { pageHead } from "@/lib/head";
import { LegalLinks } from "@/components/app/LegalPage";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: true },
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { role?: string; mode?: string } => ({ ...(typeof s["role"] === "string" ? {role:s["role"]} : {}), ...(typeof s["mode"] === "string" ? {mode:s["mode"]} : {}) }),
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); if (data.user) throw redirect({to:"/home"}); },
  head: () => {
    const head = pageHead("Sign in", "School-managed student and teacher access to Equitylabz.", "/auth");
    return { ...head, meta: [...head.meta, { name: "robots", content: "index, follow" }] };
  },
  component: AuthPage,
});
function AuthPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const role = ["student","teacher","demo"].includes(search.role ?? "") ? (search.role ?? "student") : "student";
  return <AuthCard title="Welcome to Equitylabz" subtitle="Your classroom. Your learning journey.">
    <div className="mb-5 flex items-center gap-2 rounded-xl border bg-tone-sky-soft p-3 text-sm text-foreground"><School className="size-5 shrink-0"/><span>School-managed accounts · no student self-registration</span></div>
    <Tabs value={role} onValueChange={(value) => navigate({ search: {role:value} })}>
      <TabsList className="grid h-auto w-full grid-cols-3 gap-1 rounded-xl p-1">
        <TabsTrigger value="student" className="rounded-lg py-3">Student</TabsTrigger><TabsTrigger value="teacher" className="rounded-lg py-3">Teacher</TabsTrigger><TabsTrigger value="demo" className="rounded-lg py-3">Try demo</TabsTrigger>
      </TabsList>
      <TabsContent value="student" className="mt-5 space-y-5"><div className="flex items-center gap-3"><BentoIcon kind="learn"/><div><h2 className="font-semibold">Student sign-in</h2><p className="text-sm text-muted-foreground">Use the email and password your teacher gave you.</p></div></div><SignInForm teacher={false}/><Button disabled variant="outline" className="w-full whitespace-normal"><LockKeyhole className="size-4"/>Code + PIN — coming later</Button></TabsContent>
      <TabsContent value="teacher" className="mt-5 space-y-5"><div className="flex items-center gap-3"><BentoIcon kind="teacher"/><div><h2 className="font-semibold">Teacher access</h2><p className="text-sm text-muted-foreground">Approval is required before classroom tools unlock.</p></div></div>
        {search.mode === "request" ? <TeacherRequestForm/> : <><SignInForm teacher/><Button variant="outline" className="w-full" onClick={() => navigate({search:{role:"teacher",mode:"request"}})}>Request teacher access</Button></>}
      </TabsContent>
      <TabsContent value="demo" className="mt-5 space-y-4"><div className="flex items-center gap-3"><FlaskConical className="size-8 text-tone-violet"/><div><h2 className="font-semibold">Explore without an account</h2><p className="text-sm text-muted-foreground">Fictional classroom preview. No school records are changed; progress clears on reload.</p></div></div><DemoRoleLinks/></TabsContent>
    </Tabs>
    <p className="mt-6 border-t pt-4 text-xs leading-relaxed text-muted-foreground">Student accounts use pseudonymous handles. Email is personal information, not an anonymous identity.</p>
    <LegalLinks className="mt-3" />
  </AuthCard>;
}
function DemoRoleLinks() { return <div className="grid gap-2">{([
  {panel:"tower",label:"Student preview",hint:"Learning journey and practice portfolio",kind:"dashboard"},
  {panel:"teacher",label:"Teacher preview",hint:"Sample classroom tools",kind:"teacher"},
  {panel:"parent",label:"Parent preview",hint:"Sample progress overview",kind:"parent"},
  {panel:"radar",label:"Explore the Radar",hint:"Sample market observations",kind:"radar"},
] as const).map((i) => <Link key={i.panel} to="/demo" search={{panel:i.panel}} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border bg-card p-3 hover:shadow-card"><BentoIcon kind={i.kind}/><span><span className="block text-sm font-semibold">{i.label}</span><span className="text-xs text-muted-foreground">{i.hint}</span></span></Link>)}</div>; }
function SignInForm({teacher}:{teacher:boolean}) {
  const navigate = useNavigate(); const queryClient=useQueryClient(); const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {e.preventDefault();const f=new FormData(e.currentTarget);setBusy(true);try {
    const {error}=await supabase.auth.signInWithPassword({email:String(f.get("email")??"").trim(),password:String(f.get("password")??"")});
    if(error) throw new Error("Sign-in failed. Check your email and password.");
    await queryClient.invalidateQueries({queryKey:["account"]}); const account=await queryClient.fetchQuery(accountQuery);
    await navigate({to:account.mustChangePassword ? "/home" : account.roles.includes("admin") ? "/admin" : account.roles.includes("teacher") ? "/teacherboard" : "/home"});
  } catch(e) {toast.error(e instanceof Error?e.message:"Sign-in failed. Please try again.");}finally{setBusy(false);}}
  const prefix=teacher?"teacher":"student";
  return <form onSubmit={submit} className="space-y-4"><div className="space-y-1.5"><Label htmlFor={`${prefix}-email`}>{teacher?"School email":"Email"}</Label><Input id={`${prefix}-email`} name="email" type="email" autoComplete="username" required/></div><div className="space-y-1.5"><Label htmlFor={`${prefix}-password`}>Password</Label><Input id={`${prefix}-password`} name="password" type="password" autoComplete="current-password" required/></div><Button className="w-full" disabled={busy}>{busy?"Signing in…":"Sign in"}</Button><Link to="/forgot-password" className="block text-sm font-medium text-primary">Forgot password?</Link></form>;
}
function TeacherRequestForm() {
  const navigate=Route.useNavigate(); const send=useServerFn(requestTeacherAccess);
  const mutation=useMutation({mutationFn:send,onError:(e)=>toast.error(e instanceof Error?e.message:"Request unavailable")});
  function submit(e:FormEvent<HTMLFormElement>){ e.preventDefault();const f=new FormData(e.currentTarget); const input=teacherRequestSchema.safeParse({email:String(f.get("email")??"").trim(),handle:f.get("handle"),schoolName:f.get("schoolName")}); if(!input.success){toast.error(input.error.issues[0]?.message??"Check the request");return;}mutation.mutate({data:input.data}); }
  return mutation.isSuccess ? <div role="status" className="space-y-3 rounded-xl bg-secondary p-4 text-sm"><p className="font-semibold">Request received</p><p>Your request will be reviewed. If approved, you’ll receive an account-setup email. Classroom tools remain locked until approval.</p><Button variant="outline" onClick={()=>navigate({search:{role:"teacher"}})}>Back to teacher sign-in</Button></div> : <form onSubmit={submit} className="space-y-4"><div className="space-y-1.5"><Label htmlFor="request-email">School email</Label><Input id="request-email" name="email" type="email" required maxLength={254}/></div><div className="space-y-1.5"><Label htmlFor="request-handle">Display handle</Label><Input id="request-handle" name="handle" required pattern="[A-Za-z0-9_]{2,24}" maxLength={24}/></div><div className="space-y-1.5"><Label htmlFor="request-school">School name</Label><Input id="request-school" name="schoolName" required minLength={2} maxLength={120}/></div><Button className="w-full" disabled={mutation.isPending}>Submit teacher request</Button><Button variant="link" type="button" onClick={()=>navigate({search:{role:"teacher"}})}>Back to sign in</Button></form>;
}
