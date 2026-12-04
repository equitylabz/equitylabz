import { useState } from "react";
import { Eye, MessageCircleQuestion, NotebookPen, Settings2, ShieldCheck } from "lucide-react";
import { CoachPresence } from "./CoachAvatar";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { CoachSetup } from "./CoachSetup";
import { CoachConversation } from "./CoachConversation";
import { CoachWorkshop, CoachInstrumentSelect } from "./CoachWorkshop";
import { DemoLink } from "./DemoLink";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { coachContext, etfReminder, COACH_GOALS } from "@/lib/equity-coach";
import { money, quote, sessionLabel } from "@/lib/demo-market";

export function EquityCoachPage() {
  const {
    state,
    coachIdentity,
    coachConfigured,
    coachIdentityLoading,
    coachWorkspace,
    activeModule,
  } = useDemo();
  const [tab, setTab] = useState("questions");
  const context = coachContext(
    state,
    coachWorkspace.draft.code,
    activeModule,
    "",
    coachIdentity.tone,
  );
  const reminder = etfReminder(context.corePercent);
  const instrument = quote(coachWorkspace.draft.code, state.day);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Equity Coach"
        intro="Notice. Explain. Decide. Review. Your thinking partner in the classroom simulation."
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <CoachPresence identity={coachIdentity} />
          <p className="mt-2 text-xs text-muted-foreground">
            {COACH_GOALS.find((g) => g.value === coachIdentity.goal)?.label} ·{" "}
            {coachConfigured ? "synced across every page" : "complete setup to sync everywhere"}
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-tone-teal">
          <ShieldCheck className="size-4" />
          Education, not financial advice
        </span>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid h-auto w-full grid-cols-3">
          <TabsTrigger value="questions" className="gap-1.5 px-2 py-2">
            <MessageCircleQuestion className="size-4 shrink-0" />
            Questions
          </TabsTrigger>
          <TabsTrigger value="workshop" className="gap-1.5 px-2 py-2">
            <NotebookPen className="size-4 shrink-0" />
            Workshop
          </TabsTrigger>
          <TabsTrigger value="setup" className="gap-1.5 px-2 py-2">
            <Settings2 className="size-4 shrink-0" />
            Setup
          </TabsTrigger>
        </TabsList>
        <TabsContent value="questions" className="pt-4">
          {coachIdentityLoading ? (
            <p role="status" className="py-4 text-sm text-muted-foreground">
              Loading your coach setup…
            </p>
          ) : !coachConfigured ? (
            <CoachSetup onSaved={() => setTab("questions")} />
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_240px]">
              <CoachConversation />
              <aside className="space-y-5 border-t pt-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
                <h2 className="font-bold">My classroom context</h2>
                <CoachInstrumentSelect />
                {instrument ? (
                  <div className="border-l-2 border-tone-violet pl-3">
                    <p className="text-xs text-muted-foreground">
                      {sessionLabel(state.day)} · fictional close
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {instrument.code} · {money(instrument.price)}
                    </p>
                    <p className="mt-1 text-sm">
                      {instrument.change.toFixed(2)}% change · {instrument.volume.toFixed(2)}× RVOL
                    </p>
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Virtual cash</p>
                    <p className="mt-1 font-bold">{money(state.cash)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Pending orders</p>
                    <p className="mt-1 font-bold">
                      {state.orders.filter((o) => o.status === "pending").length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Watchlist</p>
                    <p className="mt-1 font-bold">{state.watchlist.length} instruments</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Company exposure</p>
                    <p className="mt-1 font-bold">{context.maxCompanyPercent.toFixed(1)}% max</p>
                  </div>
                </div>
                <div className="rounded-lg bg-tone-emerald-soft p-4">
                  <p className="text-sm font-bold text-tone-emerald">
                    ETF core · {reminder.percent.toFixed(1)}%
                  </p>
                  <p className="mt-2 text-xs leading-relaxed">
                    {reminder.met
                      ? "The 40% classroom target is met. ETF holdings can still overlap and carry risk."
                      : "A gentle reminder: the classroom ETF target is 40%. It is not an order block. Take time to investigate; no trade is required."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <DemoLink to="/radar">
                      <Eye />
                      Radar
                    </DemoLink>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <DemoLink to="/portfolio">Portfolio</DemoLink>
                  </Button>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  These observations come from your fictional simulation. A future market feed will
                  remain separate from practice prices and fills.
                </p>
              </aside>
            </div>
          )}
        </TabsContent>
        <TabsContent value="workshop">
          <CoachWorkshop />
        </TabsContent>
        <TabsContent value="setup">
          <CoachSetup onSaved={() => setTab("questions")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
