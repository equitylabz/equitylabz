import { useState } from "react";
import { Navigate } from "@tanstack/react-router";
import { Eye, MessageCircleQuestion, NotebookPen, Settings2, ShieldCheck, Sunrise } from "lucide-react";
import { CoachPresence } from "./CoachAvatar";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { CoachConversation } from "./CoachConversation";
import { CoachWorkshop, CoachInstrumentSelect } from "./CoachWorkshop";
import { CoachBriefing } from "./CoachBriefing";
import { CoachSetupPage } from "./CoachSetupPage";
import { DemoLink } from "./DemoLink";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { coachContext, etfReminder, COACH_GOALS } from "@/lib/equity-coach";
import { money, quote, sessionLabel } from "@/lib/demo-market";

export function EquityCoachPage() {
  const { state, guest, coachIdentity, coachConfigured, coachIdentityLoading, coachWorkspace, activeModule } = useDemo();
  const [tab, setTab] = useState("briefing");
  const context = coachContext(state, coachWorkspace.draft.code, activeModule, "", coachIdentity.tone);
  const reminder = etfReminder(context.corePercent);
  const instrument = quote(coachWorkspace.draft.code, state.day);
  if (coachIdentityLoading) {
    return (
      <div className="space-y-5" role="status" aria-label="Loading Equity Coach">
        <div className="h-40 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
        <div className="h-72 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
        <span className="sr-only">Loading your coach, briefing and classroom data…</span>
      </div>
    );
  }
  if (!coachConfigured) return guest ? <CoachSetupPage /> : <Navigate to="/coach/setup" replace />;
  return (
    <div className="space-y-5 pb-16">
      <PageHeader title="Equity Coach" intro="Notice. Explain. Decide. Review. Your thinking partner in the classroom simulation." />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <CoachPresence identity={coachIdentity} />
          <p className="mt-2 text-xs text-muted-foreground">{COACH_GOALS.find((goal) => goal.value === coachIdentity.goal)?.label} · synced across every page</p>
        </div>
        <Button asChild variant="outline" size="sm"><DemoLink to="/coach/setup"><Settings2 />Change coach</DemoLink></Button>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="flex items-center gap-1.5 rounded-full bg-tone-emerald-soft px-3 py-1.5 text-tone-emerald"><ShieldCheck className="size-4" />Rule-based · education, not financial advice</span>
        <span className="rounded-full bg-tone-sky-soft px-3 py-1.5 text-tone-sky">Your chat stays in this visit and is not shared with teachers</span>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid h-auto w-full grid-cols-3 pr-20 sm:pr-0">
          <TabsTrigger value="briefing" className="gap-1.5 px-2 py-2"><Sunrise className="size-4 shrink-0" />Briefing</TabsTrigger>
          <TabsTrigger value="questions" className="gap-1.5 px-2 py-2"><MessageCircleQuestion className="size-4 shrink-0" />Questions</TabsTrigger>
          <TabsTrigger value="workshop" className="gap-1.5 px-2 py-2"><NotebookPen className="size-4 shrink-0" />Theses</TabsTrigger>
        </TabsList>
        <TabsContent value="briefing"><CoachBriefing /></TabsContent>
        <TabsContent value="questions" className="pt-4">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_240px]">
            <CoachConversation />
            <aside className="space-y-5 border-t pt-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-5">
              <h2 className="font-bold">My classroom context</h2>
              <CoachInstrumentSelect />
              {instrument ? <div className="border-l-2 border-tone-violet pl-3"><p className="text-xs text-muted-foreground">{sessionLabel(state.day)} · fictional close</p><p className="mt-1 text-lg font-bold">{instrument.code} · {money(instrument.price)}</p><p className="mt-1 text-sm">{instrument.change.toFixed(2)}% change · {instrument.volume.toFixed(2)}× RVOL</p></div> : null}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Virtual cash</p><p className="mt-1 font-bold">{money(state.cash)}</p></div>
                <div><p className="text-xs text-muted-foreground">Pending orders</p><p className="mt-1 font-bold">{state.orders.filter((order) => order.status === "pending").length}</p></div>
                <div><p className="text-xs text-muted-foreground">Watchlist</p><p className="mt-1 font-bold">{state.watchlist.length} instruments</p></div>
                <div><p className="text-xs text-muted-foreground">Company exposure</p><p className="mt-1 font-bold">{context.maxCompanyPercent.toFixed(1)}% max</p></div>
              </div>
              <div className="rounded-lg bg-tone-emerald-soft p-4"><p className="text-sm font-bold text-tone-emerald">ETF core · {reminder.percent.toFixed(1)}%</p><p className="mt-2 text-xs leading-relaxed">{reminder.met ? "The 40% classroom target is met. ETF holdings can still overlap and carry risk." : "A gentle reminder: the classroom ETF target is 40%. It is not an order block. Take time to investigate; no trade is required."}</p></div>
              <div className="flex flex-wrap gap-2"><Button asChild size="sm" variant="outline"><DemoLink to="/radar"><Eye />Radar</DemoLink></Button><Button asChild size="sm" variant="outline"><DemoLink to="/portfolio">Portfolio</DemoLink></Button></div>
              <p className="text-xs leading-relaxed text-muted-foreground">Simulation observations stay separate from real market observations and practice fills.</p>
            </aside>
          </div>
        </TabsContent>
        <TabsContent value="workshop"><CoachWorkshop /></TabsContent>
      </Tabs>
    </div>
  );
}
