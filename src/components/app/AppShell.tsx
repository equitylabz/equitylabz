import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { NAV, type NavTone } from "@/lib/nav";
import { TierMedallion } from "./BrandIcons";

const TONE: Record<NavTone, string> = {
  emerald: "bg-tone-emerald-soft text-tone-emerald",
  teal: "bg-tone-teal-soft text-tone-teal",
  sky: "bg-tone-sky-soft text-tone-sky",
  navy: "bg-tone-navy-soft text-tone-navy",
  amber: "bg-tone-amber-soft text-tone-amber",
  slate: "bg-tone-slate-soft text-tone-slate",
};
import { TIERS, tierFor } from "@/lib/tiers";
import { ComplianceBar } from "./ComplianceBar";
import { BrandMark } from "./BrandMark";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DemoProvider, useDemo } from "./DemoProvider";
import { DemoNotice, TeacherDemo, ParentDemo } from "./ClassroomViews";
import { demoXp } from "@/lib/demo-engine";
import { CoachButton, SimulationCoachDrawer } from "./SimulationCoachDrawer";

function ProfileHub() {
  const account = useAccount();
  const { state } = useDemo();
  const earned = demoXp(state);
  const xp = account.xp + earned;
  const { current, next, progress } = tierFor(xp);
  const tierIndex = TIERS.indexOf(current);
  const isTeacher = account.roles.includes("teacher");
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-card">
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-primary font-display text-lg font-bold text-primary-foreground">
          {account.handle.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{account.handle}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
              {isTeacher
                ? "Teacher"
                : account.requestedRole === "teacher"
                  ? "Teacher · pending"
                  : current.name}
            </span>
            {account.classCode ? (
              <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-foreground">
                Class {account.classCode}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {!isTeacher ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-3">
            <TierMedallion tier={tierIndex} size={44} />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                Tier {tierIndex + 1} of {TIERS.length}
              </p>
              <p className="truncate text-sm font-semibold text-foreground">{current.name}</p>
            </div>
          </div>
          <div className="mb-1.5 flex justify-between text-xs tabular-nums">
            <span className="font-semibold text-gold-foreground">★ {xp} XP</span>
            <span className="text-muted-foreground">
              {next ? `${next.minXp - xp} XP to ${next.name}` : "Top tier"}
            </span>
          </div>
          <Progress value={progress * 100} aria-label="XP progress" />
          <p className="mt-2 text-[11px] text-muted-foreground">
            Includes {earned} demo XP · not credited to your account
          </p>
        </div>
      ) : null}
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { setView } = useDemo();
  const queryClient = useQueryClient();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <nav className="space-y-1.5" aria-label="Main menu">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={() => {
            setView("student");
            onNavigate?.();
          }}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-transparent bg-card px-3 py-2.5 text-foreground transition-colors hover:border-border"
          activeProps={{ className: "border-primary! bg-secondary!" }}
        >
          <span
            className={`flex size-9 items-center justify-center rounded-xl border border-border ${TONE[item.tone]}`}
          >
            <item.icon className="size-4.5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{item.label}</span>
            <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </Link>
      ))}
      <Button
        type="button"
        variant="ghost"
        onClick={signOut}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <LogOut className="size-4" /> Sign out
      </Button>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const account = useAccount();
  return (
    <DemoProvider key={account.userId} userId={account.userId}>
      <AppShellContent>{children}</AppShellContent>
    </DemoProvider>
  );
}

function AppShellContent({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { view, setView } = useDemo();
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <div className="min-h-screen">
      <ComplianceBar view={view} onViewChange={setView} />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 lg:hidden">
        <Link to="/dashboard" className="flex items-center gap-2">
          <BrandMark size={64} />
          <span className="font-display font-bold text-foreground">
            Equity<span className="text-brand-labz">labz</span>
          </span>
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <Menu className="size-4" /> Menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 space-y-4 overflow-y-auto bg-background p-4">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <ProfileHub />
            <NavList onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-16 lg:pt-6">
        <aside className="hidden w-72 shrink-0 space-y-4 lg:block">
          <Link to="/dashboard" className="flex items-center gap-2 px-1">
            <BrandMark size={72} />
            <span className="font-display text-lg font-bold text-foreground">
              Equity<span className="text-brand-labz">labz</span>
            </span>
          </Link>
          <ProfileHub />
          <NavList />
        </aside>
        <main className="min-w-0 max-w-[960px] flex-1">
          <DemoNotice />
          {view === "student" && pathname !== "/portfolio" ? (
            <div className="mb-4 flex justify-end">
              <CoachButton />
            </div>
          ) : null}
          {view === "teacher" ? <TeacherDemo /> : view === "parent" ? <ParentDemo /> : children}
        </main>
      </div>
      <SimulationCoachDrawer />
    </div>
  );
}
