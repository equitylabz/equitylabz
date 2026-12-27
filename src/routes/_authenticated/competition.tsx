import { createFileRoute, Link } from "@tanstack/react-router";
import { accountQuery, useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel } from "@/components/app/Page";
import { CompetitionViews } from "@/components/app/CompetitionViews";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/competition")({
  staticData: { sitemap: false },
  head: () => pageHead("Competition & Portfolio Defense", "Explore Balanced Mastery class challenges, submit a portfolio defense and track proposed Queensland learning pathways."),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(accountQuery);
  },
  component: Competition,
});

function Competition() {
  const account = useAccount();
  const isTeacher = account.roles.includes("teacher");
  return (
    <div className="space-y-6">
      <PageHeader title="Competition" intro="Balanced Mastery · Classroom evidence · Proposed Queensland pathways" />
      {isTeacher ? (
        <Panel>
          <p className="font-semibold text-foreground">Looking for your classes?</p>
          <p className="mt-1 text-sm text-muted-foreground">Class progress, student accounts and defenses to review now live on the Teacherboard.</p>
          <Button asChild className="mt-3"><Link to="/teacherboard">Open Teacherboard</Link></Button>
        </Panel>
      ) : null}
      {!isTeacher && account.requestedRole === "teacher" ? (
        <Panel className="bg-gold-soft">
          <p className="font-semibold text-foreground">Your teacher account is awaiting approval</p>
          <p className="mt-1 text-sm text-foreground">Once approved, the Teacherboard unlocks in the Menu so you can create classes and view student work.</p>
        </Panel>
      ) : null}
      <CompetitionViews xp={account.xp} />
    </div>
  );
}
