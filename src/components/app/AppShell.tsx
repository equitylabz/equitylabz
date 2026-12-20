import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ChevronRight, Lock, LogOut, Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/hooks/use-account";
import { NAV } from "@/lib/nav";
import { schoolAccess } from "@/lib/school-accounts";
import { roleViews } from "@/lib/role-views";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SchoolAccessGate } from "./SchoolAccessGate";
import { BentoIcon, type BentoKind } from "./BrandIcons";
import { useTower } from "@/hooks/use-tower";
import { FLOOR_ICONS } from "./EquityTower";

const NAV_BENTO: Record<(typeof NAV)[number]["to"], BentoKind> = {
  "/home": "home",
  "/dashboard": "dashboard",
  "/equityed": "learn",
  "/watchlist": "watchlist",
  "/portfolio": "portfolio",
  "/radar": "radar",
  "/competition": "competition",
  "/settings": "settings",
  "/admin": "teacher",
  "/teacherboard": "teacher",
};
import { ComplianceBar } from "./ComplianceBar";
import { BrandMark } from "./BrandMark";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DemoProvider, useDemo } from "./DemoProvider";
import { DemoNotice, TeacherDemo, ParentDemo } from "./ClassroomViews";
import { useXpSync } from "@/hooks/use-xp-sync";
import { MarketTicker } from "./MarketTicker";
import { IdentityBanner } from "./IdentityBanner";

function ProfileHub() {
  const account = useAccount();
  const xp = account.xp;
  const { status } = useTower();
  const current = status.floor;
  const next = status.next;
  const progress = next ? Math.min(1, Math.max(0, (xp - current.minXp) / Math.max(1, next.minXp - current.minXp))) : 1;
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
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
              {account.roles.includes("admin") ? "Administrator" : isTeacher
                ? "Teacher"
                : account.requestedRole === "teacher"
                  ? "Teacher · pending"
                  : current.name}
            </span>
            {account.classCode ? (
              <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-foreground">
                Class {account.classCode}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {!isTeacher ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-3">
            <img src={FLOOR_ICONS[current.id]} alt="" width={48} height={48} className="size-12" />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Equity Tower · Floor {current.id} of 7
              </p>
              <p className="truncate text-sm font-semibold text-foreground">{current.name}</p>
            </div>
          </div>
          <div className="mb-1.5 flex justify-between text-xs tabular-nums">
            <span className="font-semibold text-gold-foreground">★ {xp} XP</span>
            <span className="text-muted-foreground">
              {next ? `${next.minXp - xp} XP to ${next.name}` : "Top floor"}
            </span>
          </div>
          <Progress value={progress * 100} aria-label="XP progress" />
          <p className="mt-2 text-xs text-muted-foreground">
            Saved to your account · mastery, learning activities, theses and balanced closes
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** Clears cached account data, signs out and opens the sign-in page on the chosen role. */
function useSignOut(role?: "student") {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true, ...(role ? { search: { role } } : {}) });
  };
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const account = useAccount();
  const { setView } = useDemo();
  const { status } = useTower();
  const signOut = useSignOut();
  return (
    <nav className="space-y-1.5" aria-label="Main menu">
      {NAV.filter((item) => (item.label !== "Teacherboard" || account.roles.includes("teacher")) && (item.to !== "/admin" || account.roles.includes("admin"))).map((item) => (
        <Link
          key={item.label}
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
          {item.to === "/radar" && !status.radarUnlocked ? (
            <Lock className="size-4 text-home-violet" aria-label="Locked until Analyst" />
          ) : (
            <ChevronRight className="size-4 text-muted-foreground" />
          )}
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
  const access = schoolAccess(account.roles, account.mustChangePassword ?? false);
  if (access !== "ready") return <SchoolAccessGate password={access === "password"} />;
  return (
    <DemoProvider key={account.userId} userId={account.userId}>
      <AppShellContent>{children}</AppShellContent>
    </DemoProvider>
  );
}

function AppShellContent({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const showTicker = true;
  const { view: chosenView, setView } = useDemo();
  const account = useAccount();
  const navigate = useNavigate();
  const access = roleViews(account.roles);
  const signInAsStudent = useSignOut("student");
  const [studentPrompt, setStudentPrompt] = useState(false);
  // Students only ever see their own pages; the sample teacher and parent views stay closed to them.
  const view = access.locked.includes(chosenView) ? "student" : chosenView;
  const activeTab = view === "student" && access.studentNeedsAccount ? "teacher" : view;
  function changeView(next: typeof view) {
    if (access.locked.includes(next)) return;
    if (next === "student" && access.studentNeedsAccount) { setStudentPrompt(true); return; }
    if (next === "teacher" && access.realTeacherboard) { setView("student"); void navigate({ to: "/teacherboard" }); return; }
    setView(next);
  }
  useXpSync();
  return (
    <div className="min-h-screen">
      <ComplianceBar view={activeTab} onViewChange={changeView} locked={access.locked} />
      <Dialog open={studentPrompt} onOpenChange={setStudentPrompt}>
        <DialogContent>
          <DialogTitle>The Student view needs a student account</DialogTitle>
          <DialogDescription>Your teacher account does not have a student workspace. Create a student account for yourself in the Teacherboard, using a different email from your teacher one, then sign in with it under Student.</DialogDescription>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => { setStudentPrompt(false); setView("student"); void navigate({ to: "/teacherboard", search: { tab: "students" } }); }}>Create my student account</Button>
            <Button onClick={() => void signInAsStudent()}>Sign in as a student</Button>
          </div>
        </DialogContent>
      </Dialog>
      <header className={`relative z-30 mx-auto mt-3 grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-3xl border bg-card p-3 shadow-card sm:p-4 ${showTicker ? "" : "lg:hidden"}`}>
        {showTicker ? <MarketTicker className="col-start-1 row-start-1 hidden h-12 w-full md:flex" /> : null}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="col-start-2 row-start-1 h-10 shrink-0 rounded-xl px-4 md:h-12">
              <Menu className="size-4" /> Menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 space-y-4 overflow-y-auto bg-card-strong p-4 backdrop-blur-xl">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className={showTicker ? "md:hidden" : ""}><ProfileHub /></div>
            <NavList onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="col-span-2 row-start-2 min-w-0"><IdentityBanner /></div>
      </header>
      <div className={`mx-auto flex max-w-6xl gap-6 px-4 pb-16 ${showTicker ? "pt-6" : "lg:pt-6"}`}>
        {showTicker ? (
          <aside aria-label="Student profile and navigation" className="hidden h-fit w-64 shrink-0 space-y-4 md:block">
            <ProfileHub />
            <NavList />
          </aside>
        ) : (
        <aside className="hidden h-fit w-72 shrink-0 space-y-4 rounded-3xl border bg-card p-4 shadow-card lg:block">
          <Link to="/home" className="flex items-center gap-2 px-1">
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
