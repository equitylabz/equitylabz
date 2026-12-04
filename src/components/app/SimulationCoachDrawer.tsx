import { MessageCircleQuestion, ShieldCheck, ArrowUpRight } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { CoachConversation } from "./CoachConversation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";

export function CoachButton() {
  const { requestCoach } = useDemo();
  return <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal text-tone-teal" onClick={() => requestCoach()}><MessageCircleQuestion className="shrink-0" />Ask Equity Coach</Button>;
}
export function SimulationCoachDrawer() {
  const { guest, coachIdentity, coachOpen, setCoachOpen, coachPrompt, activeModule } = useDemo();
  return <Sheet open={coachOpen} onOpenChange={setCoachOpen}>
    <SheetContent side="right" className="flex h-dvh w-full flex-col gap-4 p-4 sm:max-w-lg">
      <div className="pr-8"><SheetTitle className="flex items-center gap-2"><MessageCircleQuestion className="text-tone-teal" />{coachIdentity.nickname} · Equity Coach</SheetTitle><SheetDescription>{guest ? "Local guest tutor" : "AI classroom tutor with safe local fallback"} · fictional simulation</SheetDescription></div>
      <div className="flex gap-2 border-l-2 border-tone-emerald bg-tone-emerald-soft p-3 text-xs leading-relaxed"><ShieldCheck className="size-4 shrink-0 text-tone-emerald" /><p>Education only. No recommendations, price predictions or personal financial advice. The 40% ETF target is a gentle reminder, not an order block.</p></div>
      <Button asChild variant="outline" className="shrink-0"><DemoLink to="/coach" onClick={() => setCoachOpen(false)}>Coach setup & thesis workshop<ArrowUpRight /></DemoLink></Button>
      <div className="min-h-0 flex-1 overflow-y-auto pr-1"><CoachConversation key={`${coachOpen}-${coachPrompt}-${activeModule}`} initialPrompt={coachPrompt} compact /></div>
    </SheetContent>
  </Sheet>;
}
