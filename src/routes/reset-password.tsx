import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recoverSchoolPassword } from "@/lib/school-accounts.functions";
import { recoveryPasswordSchema } from "@/lib/school-accounts";
import { AuthCard } from "@/components/app/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  ssr: false,
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, follow" },
      { title: "Choose a new password — Equitylabz" },
      { name: "description", content: "Set a new password for your Equitylabz account." },
      { property: "og:title", content: "Choose a new password — Equitylabz" },
      { property: "og:description", content: "Set a new password for your Equitylabz account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const recover = useServerFn(recoverSchoolPassword);
  const mutation = useMutation({ gcTime: 0, mutationFn: recover, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["account"] }); toast.success("Password updated"); await navigate({ to: "/home" }); }, onError: (e) => toast.error(e instanceof Error ? e.message : "Password change failed") });
  const busy = mutation.isPending;
  const isRecovery = window.location.hash.includes("type=recovery");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = recoveryPasswordSchema.safeParse({ password: form.get("password"), confirmation: form.get("confirmation") });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check your passwords"); return; }
    mutation.mutate({ data: parsed.data });
  }
  return (
    <AuthCard title="Choose a new password">
      {!isRecovery ? (
        <p className="mb-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">Open this page from your password-reset or teacher account-setup email.</p>
      ) : null}
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" />
        </div>
        <div className="space-y-1.5"><Label htmlFor="confirmation">Confirm new password</Label><Input id="confirmation" name="confirmation" type="password" required autoComplete="new-password" /></div>
        <Button type="submit" className="w-full" disabled={busy}>Save password</Button>
      </form>
    </AuthCard>
  );
}
