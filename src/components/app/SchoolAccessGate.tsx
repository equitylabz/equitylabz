import { useState, type FormEvent } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "./AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeTemporaryPassword } from "@/lib/school-accounts.functions";
import { passwordChangeSchema } from "@/lib/school-accounts";
export function SchoolAccessGate({password}:{password:boolean}) {
  const queryClient=useQueryClient(); const navigate=useNavigate();const [busy,setBusy]=useState(false);
  const change=useServerFn(changeTemporaryPassword);
  const mutation=useMutation({gcTime:0,mutationFn:change,onSuccess:async(result)=>{await supabase.auth.setSession(result.session);await queryClient.invalidateQueries({queryKey:["account"]});toast.success("Password changed. Your classroom is ready.");await navigate({to:"/home"});},onError:(e)=>toast.error(e instanceof Error?e.message:"Password change failed")});
  async function signOut(){setBusy(true);await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:"/auth",replace:true});}
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const parsed=passwordChangeSchema.safeParse({currentPassword:f.get("currentPassword"),password:f.get("password"),confirmation:f.get("confirmation")});if(!parsed.success){toast.error(parsed.error.issues[0]?.message??"Check your passwords");return;}mutation.mutate({data:parsed.data});}
  return <AuthCard title={password?"Set your own password":"Teacher access pending"} subtitle={password?"Replace your teacher-issued password before entering the classroom.":"An administrator must approve your account before classroom tools unlock."}>
    {password?<form onSubmit={submit} className="space-y-4"><div className="space-y-1.5"><Label htmlFor="current-password">Current password</Label><Input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required/></div><div className="space-y-1.5"><Label htmlFor="new-password">New password</Label><Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required/></div><div className="space-y-1.5"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" required/></div><p className="text-xs text-muted-foreground">Use at least 8 characters and choose a different password. Keep it private.</p><Button className="w-full" disabled={mutation.isPending}>Save my password</Button></form>:<p className="rounded-xl bg-secondary p-4 text-sm">You can sign out and return after approval. Signing in or choosing a role does not grant teacher access.</p>}
    <Button variant="ghost" className="mt-4 w-full" disabled={busy} onClick={signOut}>Sign out</Button>
  </AuthCard>;
}
