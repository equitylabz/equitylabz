import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { NAV } from "@/lib/nav";
import { BentoIcon, TierMedallion, type BentoKind } from "./BrandIcons";

const NAV_BENTO: Record<(typeof NAV)[number]["to"], BentoKind> = {
  "/dashboard": "dashboard",
  "/equityed": "learn",
  "/watchlist": "watchlist",
  "/portfolio": "portfolio",
  "/radar": "radar",
  "/competition": "competition",
  "/settings": "settings",
};
import { TIERS, tierFor } from "@/lib/tiers";
import { ComplianceBar } from "./ComplianceBar";
import { BrandMark } from "./BrandMark";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DemoProvider, useDemo } from "./DemoProvider";
import { DemoNotice, TeacherDemo, ParentDemo } from "./ClassroomViews";
import { useXpSync } from "@/hooks/use-xp-sync";
import { MarketTicker } from "./MarketTicker";

function ProfileHub() {
  const account = useAccount();
  const xp = account.xp;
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
            Saved to your account · mastery, learning activities, theses and balanced closes
          </p>
        </div>
      ) : null}
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const account = useAccount();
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
      {NAV.filter((item) => item.label !== "Teacherboard" || account.roles.includes("teacher")).map((item) => (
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
          <BentoIcon kind={NAV_BENTO[item.to]} />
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
  const showTicker = useLocation({ select: (location) => location.pathname === "/dashboard" });
  const { view, setView } = useDemo();
  useXpSync();
  return (
    <div className="min-h-screen">
      <ComplianceBar view={view} onViewChange={setView} />
      <header className={`relative z-30 mx-auto mt-3 grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-card sm:grid-cols-[auto_minmax(0,1fr)_auto] ${showTicker ? "" : "lg:hidden"}`}>
        <Link to="/dashboard" className="flex min-w-0 items-center gap-2">
          <BrandMark size={64} />
          <span className="font-display font-bold text-foreground">
            Equity<span className="text-brand-labz">labz</span>
          </span>
        </Link>
        {showTicker ? <MarketTicker className="hidden md:flex" /> : null}
        <div className={showTicker ? "hidden sm:block md:hidden" : "hidden sm:block"} />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="col-start-2 row-start-1 shrink-0 sm:col-start-3">
              <Menu className="size-4" /> Menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 space-y-4 overflow-y-auto bg-card-strong p-4 backdrop-blur-xl">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className={showTicker ? "md:hidden" : ""}><ProfileHub /></div>
            <NavList onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <div className={`mx-auto flex max-w-6xl gap-6 px-4 pb-16 ${showTicker ? "pt-6" : "lg:pt-6"}`}>
        {showTicker ? (
          <aside aria-label="Student profile and navigation" className="hidden h-fit w-64 shrink-0 space-y-4 md:block">
            <ProfileHub />
            <NavList />
          </aside>
        ) : (
        <aside className="hidden h-fit w-72 shrink-0 space-y-4 rounded-3xl border bg-card p-4 shadow-card lg:block">
          <Link to="/dashboard" className="flex items-center gap-2 px-1">
            <BrandMark size={72} />
            <span className="font-display text-lg font-bold text-foreground">
              Equity<span className="text-brand-labz">labz</span>
            </span>
          </Link>
          <ProfileHub />
          <NavList />
        </aside>
        )}
        <main className="min-w-0 max-w-[960px] flex-1">
          <DemoNotice />
          {view === "teacher" ? <TeacherDemo /> : view === "parent" ? <ParentDemo /> : children}
        </main>
      </div>
    </div>
  );
}
