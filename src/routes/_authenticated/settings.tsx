import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel } from "@/components/app/Page";
import { LegalLinks } from "@/components/app/LegalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/components/app/DemoProvider";
import { roleViews } from "@/lib/role-views";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  staticData: { sitemap: false },
  head: () => pageHead("Settings", "Account, privacy and guardian consent."),
  component: SettingsPage,
});

function SettingsPage() {
  const account = useAccount();
  const { setView } = useDemo();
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
        <h2 className="flex items-center gap-2 font-bold text-foreground"><Shield className="size-4 text-tone-teal" />Privacy & data minimisation</h2>
        <ul className="mt-2 space-y-1 text-sm text-foreground">
          <li>Your account stores your email, handle, role, class membership, year level and learning information. Email is personal information; a handle is pseudonymous, not anonymous.</li>
          <li>We do not request real student names, phone numbers, dates of birth or home addresses. Do not include personal details in handles, theses or feedback.</li>
          <li>Practice trades, learning progress, classroom feedback and sample acknowledgements are saved to your account, so they follow you across devices. Trade reflections stay on the device where you wrote them. Guest previews clear on reload.</li>
          <li>Account and learning data are stored and processed on servers in the Asia Pacific region (Mumbai, India). Australian data hosting is not currently available.</li>
        </ul>
        <LegalLinks className="mt-4" />
      </Panel>
      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h2 className="font-bold text-foreground">Parent / guardian consent</h2>
            <p className="mt-1 text-sm text-muted-foreground">Real guardian verification and consent are not enabled. Sample acknowledgements do not authorise sharing, state challenge access or university recognition.</p>
          </div>
          <Switch disabled aria-label="Guardian consent (coming soon)" />
        </div>
        {roleViews(account.roles).locked.includes("parent") ? null : <Button variant="outline" className="mt-4" onClick={() => setView("parent")}><Shield />Open sample Parent Companion</Button>}
      </Panel>
    </div>
  );
}
