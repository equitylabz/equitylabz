import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { z } from "zod";
import { accountQuery, useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { teacherboardTab } from "@/lib/teacherboard";
import { Panel } from "@/components/app/Page";
import { Teacherboard, myClassesQuery } from "@/components/app/Teacherboard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/teacherboard")({
  staticData: { sitemap: false },
  validateSearch: z.object({ tab: z.string().optional(), class: z.string().optional() }),
  head: () => pageHead("Teacherboard", "See class progress in the Equity Tower, manage student accounts, review practice portfolios and plan lessons."),
  loader: async ({ context }) => {
    const account = await context.queryClient.ensureQueryData(accountQuery);
    if (account.roles.includes("teacher")) await context.queryClient.ensureQueryData(myClassesQuery(account.userId));
  },
  errorComponent: ({ error }: ErrorComponentProps) => (
    <Panel><p className="font-semibold">The Teacherboard could not be loaded.</p><p className="mt-1 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Please try again."}</p></Panel>
  ),
  notFoundComponent: () => <Panel><p className="font-semibold">That Teacherboard page does not exist.</p></Panel>,
  component: TeacherboardPage,
});

function TeacherboardPage() {
  const account = useAccount();
  const search = Route.useSearch();
  if (!account.roles.includes("teacher"))
    return (
      <Panel className="bg-gold-soft">
        <p className="font-semibold text-foreground">{account.requestedRole === "teacher" ? "Your teacher account is awaiting approval" : "The Teacherboard is for approved teachers"}</p>
        <p className="mt-1 text-sm text-foreground">{account.requestedRole === "teacher" ? "Once the administrator approves your request, your classes and students appear here." : "Ask your school's administrator if you need teacher access."}</p>
        <Button asChild variant="outline" className="mt-4"><Link to="/home">Back to Home</Link></Button>
      </Panel>
    );
  return <Teacherboard tab={teacherboardTab(search.tab)} chosenClass={search.class} />;
}
