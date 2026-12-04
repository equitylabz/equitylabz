import { useNavigate } from "@tanstack/react-router";
import { CoachSetup } from "./CoachSetup";
import { PageHeader } from "./Page";
import { useDemo } from "./DemoProvider";

export function CoachSetupPage() {
  const { guest, coachIdentityLoading } = useDemo();
  const navigate = useNavigate();
  return (
    <div className="space-y-5">
      <PageHeader title="Meet your Equity Coach" intro="Choose one illustrated guide for your whole Equitylabz learning journey." />
      <section className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
        {coachIdentityLoading ? (
          <div role="status" className="space-y-4" aria-label="Loading saved coach">
            <div className="h-8 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="h-48 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
            <span className="sr-only">Loading your saved coach…</span>
          </div>
        ) : (
          <CoachSetup onSaved={() => {
            if (guest) void navigate({ to: "/demo", search: { panel: "coach" } });
            else void navigate({ to: "/coach" });
          }} />
        )}
      </section>
    </div>
  );
}
