import { ShieldCheck } from "lucide-react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AuthCard } from "@/components/app/AuthCard";
import { BentoIcon, type BentoKind } from "@/components/app/BrandIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Sign in — Equitylabz" },
      { name: "description", content: "Sign in as a student or teacher to Equitylabz." },
      { property: "og:title", content: "Sign in — Equitylabz" },
      { property: "og:description", content: "Sign in as a student or teacher to Equitylabz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  return (
    <AuthCard title="Welcome to Equitylabz" subtitle="Learn money and markets by doing.">
      <Tabs defaultValue="student">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="student">Student</TabsTrigger>
          <TabsTrigger value="teacher">Teacher</TabsTrigger>
          <TabsTrigger value="guest">Guest demo</TabsTrigger>
        </TabsList>
        <TabsContent value="student" className="mt-5">
          <StudentPanel />
        </TabsContent>
        <TabsContent value="teacher" className="mt-5">
          <EmailForm role="teacher" />
        </TabsContent>
        <TabsContent value="guest" className="mt-5 space-y-3">
          <p className="text-sm text-muted-foreground">
            Fictional classroom preview. No account required; guest progress clears on reload.
          </p>
          <DemoRoleLinks />
        </TabsContent>
      </Tabs>
      <div className="mt-5 border-t pt-4">
        <p className="mb-2 text-xs font-semibold text-muted-foreground">Explore a classroom demo</p>
        <DemoRoleLinks />
      </div>
    </AuthCard>
  );
}

function DemoRoleLinks() {
  return (
    <div className="grid gap-2">
      {(
        [
          { panel: "student", label: "Guest Student", hint: "Learner sandbox & portfolio", kind: "dashboard" as BentoKind, tone: "bg-tone-emerald-soft text-tone-emerald border-tone-emerald/25" },
          { panel: "teacher", label: "Educator Teacherboard", hint: "Curriculum & class analytics", kind: "teacher" as BentoKind, tone: "bg-tone-amber-soft text-tone-amber border-tone-amber/25" },
          { panel: "parent", label: "Parent Companion", hint: "Student progress overview", kind: "parent" as BentoKind, tone: "bg-tone-violet-soft text-tone-violet border-tone-violet/25" },
          { panel: "radar", label: "Explore the Radar", hint: "Instant explorer mode", kind: "radar" as BentoKind, tone: "bg-tone-sky-soft text-tone-sky border-tone-sky/25" },
        ] as const
      ).map((item) => (
        <Link key={item.panel} to="/demo" search={{ panel: item.panel }} className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 transition-shadow hover:shadow-card ${item.tone}`}>
          <BentoIcon kind={item.kind} className="bg-card" />
          <span className="min-w-0"><span className="block text-sm font-semibold text-foreground">{item.label}</span><span className="block truncate text-xs text-muted-foreground">{item.hint}</span></span>
        </Link>
      ))}
    </div>
  );
}

function StudentPanel() {
  const [method, setMethod] = useState<"email" | "pin">("email");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Sign-in method">
        <Button
          type="button"
          role="radio"
          aria-checked={method === "email"}
          onClick={() => setMethod("email")}
          className={`rounded-xl border px-3 py-2 text-sm font-medium ${method === "email" ? "border-primary bg-secondary text-secondary-foreground" : "bg-card text-muted-foreground"}`}
        >
          Email & password
        </Button>
        <Button
          type="button"
          role="radio"
          aria-checked={method === "pin"}
          onClick={() => setMethod("pin")}
          className={`rounded-xl border px-3 py-2 text-sm font-medium ${method === "pin" ? "border-primary bg-secondary text-secondary-foreground" : "bg-card text-muted-foreground"}`}
        >
          Class handle + PIN
        </Button>
      </div>
      {method === "email" ? (
        <EmailForm role="student" />
      ) : (
        <div className="space-y-3 rounded-xl border border-dashed bg-muted p-4">
          <p className="text-sm font-semibold text-foreground">Coming soon</p>
          <p className="text-sm text-muted-foreground">
            Your teacher will be able to give you a class handle and PIN, so you can sign in without
            an email address. For now, please use email.
          </p>
          <Input placeholder="Class handle" disabled aria-label="Class handle" />
          <Input placeholder="6-digit PIN" disabled aria-label="PIN" />
        </div>
      )}
    </div>
  );
}

function EmailForm({ role }: { role: "student" | "teacher" }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [generatedHandle, setGeneratedHandle] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      } else {
        const handle = String(form.get("handle") ?? "").trim();
        const classCode = String(form.get("classCode") ?? "").trim();
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { handle, requested_role: role, class_code: classCode },
          },
        });
        if (error) throw error;
        setSentTo(email);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <div className="space-y-2 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
        <p className="font-semibold">Check your email</p>
        <p>We sent a confirmation link to {sentTo}. Open it, then come back and sign in.</p>
        {role === "teacher" ? (
          <p>Teacher accounts are reviewed before the Teacherboard unlocks.</p>
        ) : null}
      </div>
    );
  }

  const prefix = `${role}-`;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}email`}>{role === "teacher" ? "School email" : mode === "signup" ? "School email (recommended)" : "Email"}</Label>
        <Input id={`${prefix}email`} name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}password`}>Password</Label>
        <Input
          id={`${prefix}password`}
          name="password"
          type="password"
          minLength={8}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          required
        />
      </div>
      {mode === "signup" ? (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`${prefix}handle`}>
              {role === "teacher" ? "Display name" : "Display handle"}
            </Label>
            <Input
              id={`${prefix}handle`}
              name="handle"
              {...(role === "student" ? { value: generatedHandle, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setGeneratedHandle(e.target.value) } : {})}
              maxLength={24}
              pattern="[A-Za-z0-9_]+"
              placeholder={role === "teacher" ? "MsNguyen" : "CairnsStudent_11"}
              required
            />
            <p className="text-xs text-muted-foreground">
              Letters, numbers and _ only. Don't use your real full name.
            </p>
            {role === "student" ? <Button type="button" variant="outline" size="sm" onClick={() => { const values = new Uint32Array(1); crypto.getRandomValues(values); setGeneratedHandle(`Learner_${String((values[0] ?? 0) % 100000000).padStart(8, "0")}`); }}><ShieldCheck />Generate a learner handle</Button> : null}
          </div>
          {role === "student" ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${prefix}classCode`}>Class code (optional)</Label>
              <Input
                id={`${prefix}classCode`}
                name="classCode"
                maxLength={6}
                placeholder="ABC123"
                className="uppercase"
              />
            </div>
          ) : null}
          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            No real name, date of birth, phone number or home address is requested. Email is personal information; handles are pseudonyms, not anonymous identities. Your account also records role, class and learning information. ST4S privacy review: coming soon.
          </p>
        </>
      ) : null}
      <Button type="submit" className="w-full" disabled={busy}>
        {mode === "signin"
          ? "Sign in"
          : role === "teacher"
            ? "Request teacher account"
            : "Create account"}
      </Button>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <Button
          type="button"
          variant="link"
          className="h-auto whitespace-normal p-0 text-left font-medium text-primary"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin" ? "New here? Create an account" : "Have an account? Sign in"}
        </Button>
        {mode === "signin" ? (
          <span className="flex gap-3">
            <Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">
              Forgot password?
            </Link>
            <Link to="/forgot-username" className="text-muted-foreground hover:text-foreground">
              Forgot username?
            </Link>
          </span>
        ) : null}
      </div>
    </form>
  );
}
