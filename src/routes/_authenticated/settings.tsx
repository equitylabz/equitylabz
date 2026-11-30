import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel } from "@/components/app/Page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => pageHead("Settings", "Account, privacy and guardian consent."),
  component: SettingsPage,
});

function SettingsPage() {
  const account = useAccount();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["account"] });

  const saveHandle = useMutation({
    mutationFn: async (handle: string) => {
      if (!/^[A-Za-z0-9_]{2,24}$/.test(handle)) throw new Error("Use 2–24 letters, numbers or _");
      const { error } = await supabase.from("profiles").update({ handle }).eq("id", account.userId);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success("Handle updated"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't save"),
  });

  const joinClass = useMutation({
    mutationFn: async (code: string) => {
      const { error } = await supabase.rpc("join_class", { _code: code });
      if (error) throw new Error(error.message.includes("not found") ? "That class code wasn't found" : error.message);
    },
    onSuccess: () => { refresh(); toast.success("Joined class"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't join"),
  });

  const isStudent = account.roles.includes("student");

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" intro="Your account, privacy and class." />
      <Panel>
        <h2 className="font-bold text-foreground">Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Signed in as {account.email}</p>
        <form className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); saveHandle.mutate(String(new FormData(e.currentTarget).get("handle") ?? "").trim()); }}>
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="handle">Display handle</Label>
            <Input id="handle" name="handle" defaultValue={account.handle} maxLength={24} />
          </div>
          <Button type="submit" variant="outline" disabled={saveHandle.isPending}>Save</Button>
        </form>
      </Panel>
      {isStudent ? (
        <Panel>
          <h2 className="font-bold text-foreground">Class</h2>
          <p className="mt-1 text-sm text-muted-foreground">{account.className ? `You're in ${account.className} (${account.classCode}).` : "You haven't joined a class yet."}</p>
          <form className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); joinClass.mutate(String(new FormData(e.currentTarget).get("code") ?? "")); }}>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="code">Class code</Label>
              <Input id="code" name="code" maxLength={6} className="uppercase" placeholder="ABC123" required />
            </div>
            <Button type="submit" variant="outline" disabled={joinClass.isPending}>Join class</Button>
          </form>
        </Panel>
      ) : null}
      <Panel>
        <h2 className="font-bold text-foreground">Privacy</h2>
        <ul className="mt-2 space-y-1 text-sm text-foreground">
          <li>We store your email (to sign in) and your display handle. Nothing else about you.</li>
          <li>We never ask for your phone number, date of birth or home address.</li>
          <li className="text-muted-foreground">ST4S privacy review: coming soon.</li>
        </ul>
      </Panel>
      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h2 className="font-bold text-foreground">Parent / guardian consent</h2>
            <p className="mt-1 text-sm text-muted-foreground">Needed to appear on the state leaderboard. Your guardian will confirm by email. Coming soon.</p>
          </div>
          <Switch disabled aria-label="Guardian consent (coming soon)" />
        </div>
      </Panel>
    </div>
  );
}
