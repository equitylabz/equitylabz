import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { accountQuery, useAccount } from "@/hooks/use-account";
import { makeClassCode } from "@/lib/class-code";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel } from "@/components/app/Page";
import { CompetitionViews } from "@/components/app/CompetitionViews";
import { StudentAccounts } from "@/components/app/StudentAccounts";
import { AccountDefenseReview } from "@/components/app/PortfolioDefenseReview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const myClassesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-classes", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select("id, name, code, year_band")
        .eq("teacher_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const Route = createFileRoute("/_authenticated/competition")({
  head: () => pageHead("Competition & Portfolio Defense", "Explore Balanced Mastery class challenges, submit a portfolio defense and track proposed Queensland learning pathways."),
  loader: async ({ context }) => {
    const account = await context.queryClient.ensureQueryData(accountQuery);
    if (account.roles.includes("teacher")) await context.queryClient.ensureQueryData(myClassesQuery(account.userId));
  },
  component: Competition,
});

function Competition() {
  const account = useAccount();
  const isTeacher = account.roles.includes("teacher");
  return (
    <div className="space-y-6">
      <PageHeader title="Competition" intro="Balanced Mastery · Classroom evidence · Proposed Queensland pathways" />
      {isTeacher ? <Teacherboard /> : null}
      {!isTeacher && account.requestedRole === "teacher" ? (
        <Panel className="bg-gold-soft">
          <p className="font-semibold text-foreground">Your teacher account is awaiting approval</p>
          <p className="mt-1 text-sm text-foreground">Once approved, the Teacherboard unlocks here so you can create classes and view student theses.</p>
        </Panel>
      ) : null}
      <CompetitionViews xp={account.xp} />
    </div>
  );
}

function Teacherboard() {
  const account = useAccount();
  const queryClient = useQueryClient();
  const { data: classes } = useSuspenseQuery(myClassesQuery(account.userId));
  const [yearBand, setYearBand] = useState("Y11-12");

  const create = useMutation({
    mutationFn: async (name: string) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const { error } = await supabase.from("classes").insert({ name, code: makeClassCode(), year_band: yearBand, teacher_id: account.userId });
        if (!error) return;
        if (error.code !== "23505") throw error;
      }
      throw new Error("Couldn't create a unique code. Please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-classes", account.userId] });
      toast.success("Class created");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't create class"),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    if (name) create.mutate(name, { onSuccess: () => form.reset() });
  }

  return (
    <Panel>
      <h2 className="text-xl font-bold text-foreground">Educator Teacherboard</h2>
      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="class-name">New class name</Label>
          <Input id="class-name" name="name" placeholder="11 Economics – Period 3" required maxLength={60} />
        </div>
        <div className="flex rounded-lg border p-1" role="radiogroup" aria-label="Year band">
          {["Y9-10", "Y11-12"].map((b) => (
            <Button key={b} variant="ghost" type="button" role="radio" aria-checked={yearBand === b} onClick={() => setYearBand(b)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${yearBand === b ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              {b === "Y9-10" ? "Year 9–10" : "Year 11–12"}
            </Button>
          ))}
        </div>
        <Button type="submit" disabled={create.isPending}>Generate class code</Button>
      </form>
      <ul className="mt-5 divide-y">
        {classes.length === 0 ? <li className="py-3 text-sm text-muted-foreground">No classes yet.</li> : null}
        {classes.map((c) => (
          <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.year_band === "Y9-10" ? "Year 9–10" : "Year 11–12"}</p>
            </div>
            <span className="rounded-lg bg-secondary px-3 py-1 font-mono text-lg font-bold tracking-widest text-secondary-foreground">{c.code}</span>
          </li>
        ))}
      </ul>
      <StudentAccounts classes={classes} />
      <AccountDefenseReview />
    </Panel>
  );
}
