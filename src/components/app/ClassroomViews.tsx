import { useState } from "react";
import { Download, ShieldCheck, GraduationCap, RotateCcw, ClipboardList } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { demoXp, initialDemo } from "@/lib/demo-engine";
import { sessionLabel } from "@/lib/demo-market";
import { PageHeader } from "./Page";
import { Button } from "@/components/ui/button";
import { INTERACTIVE_MODULES, diversificationHealth } from "@/lib/classroom-learning";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

const ROSTER = [
  {
    handle: "River07",
    reflection:
      "The sector rose too, so I cannot attribute the whole move to company news. I would compare several closes before revising my explanation.",
    mastery: 89,
    diversification: 84,
    riskReturn: 72,
    thesis:
      "BHP rose with above-average volume; I will compare the move with the Materials sector before reviewing my hypothesis.",
  },
  {
    handle: "Banksia12",
    reflection:
      "The price move was not matched by usual volume. My initial thesis needs more disclosure evidence, not a stronger prediction.",
    mastery: 78,
    diversification: 91,
    riskReturn: 65,
    thesis:
      "CBA drifted higher on lower volume; I will check whether the Financials sector shows the same pattern.",
  },
  {
    handle: "Coral21",
    reflection:
      "A quieter decline did not establish a price floor. I would check earnings and broader health-care conditions.",
    mastery: 67,
    diversification: 76,
    riskReturn: 70,
    thesis:
      "CSL fell on lower volume; I will examine company disclosures before deciding whether my explanation holds.",
  },
];
export const balancedScore = (riskReturn: number, diversification: number, mastery: number) =>
  Math.round(riskReturn * 0.5 + diversification * 0.3 + mastery * 0.2);
const ranked = [...ROSTER].sort(
  (a, b) =>
    balancedScore(b.riskReturn, b.diversification, b.mastery) -
    balancedScore(a.riskReturn, a.diversification, a.mastery),
);

export function DemoNotice() {
  const { state, setState, setView } = useDemo();
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs text-muted-foreground">
      <span>
        <span className="font-semibold text-primary">Classroom demo</span> · Illustrative data ·{" "}
        {sessionLabel(state.day)} · Progress saved on this device only
      </span>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm">
            <RotateCcw />
            Reset demo
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Reset classroom demo?</DialogTitle>
          <DialogDescription>
            This clears only your sample trades, watchlist, quiz XP and reflections on this device.
            Your account and real class records are unchanged.
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="outline">Keep progress</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                onClick={() => {
                  setState(initialDemo());
                  setView("student");
                }}
              >
                Reset demo
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function DemoLeaderboard() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Class leaderboard</h2>
        <p className="text-sm text-muted-foreground">
          Fictional class · Normalised sample scores · 50% risk-adjusted return, 30%
          diversification, 20% mastery
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3">Rank / handle</th>
              <th className="p-3">Risk-adjusted</th>
              <th className="p-3">Diversification</th>
              <th className="p-3">Mastery</th>
              <th className="p-3">Balanced</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((s, i) => (
              <tr key={s.handle} className="border-b">
                <td className="p-3 font-semibold">
                  {i + 1}. {s.handle}
                </td>
                <td className="p-3">{s.riskReturn}</td>
                <td className="p-3">{s.diversification}</td>
                <td className="p-3">{s.mastery}%</td>
                <td className="p-3 font-bold text-primary">
                  {balancedScore(s.riskReturn, s.diversification, s.mastery)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function TeacherDemo() {
  const [band, setBand] = useState("Y9-10");
  function exportRubric() {
    const csv = [
      "Handle,Year band,Risk-adjusted score,Diversification,Mastery,Balanced mastery,Radar thesis,Reflection note",
      ...ROSTER.map((s) =>
        [
          s.handle,
          band,
          s.riskReturn,
          s.diversification,
          s.mastery,
          balancedScore(s.riskReturn, s.diversification, s.mastery),
          s.thesis,
          s.reflection,
        ]
          .map((v) => `"${String(v).replaceAll('"', '""')}"`)
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Equitylabz-fictional-class-rubric.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="Educator Teacherboard"
        intro="Fictional class: Economics Lab · Class code EQZ-2026 · 3 learners · Demo records only"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex gap-1 rounded-md border p-1"
          role="group"
          aria-label="Teaching year band"
        >
          {["Y9-10", "Y11-12"].map((b) => (
            <Button
              key={b}
              variant={band === b ? "default" : "ghost"}
              size="sm"
              aria-pressed={band === b}
              onClick={() => setBand(b)}
            >
              {b === "Y9-10" ? "Year 9–10" : "Year 11–12"}
            </Button>
          ))}
        </div>
        <Button variant="outline" onClick={exportRubric}>
          <Download />
          Export rubric CSV
        </Button>
      </div>
      <section className="border-y py-4">
        <h2 className="font-semibold">
          {band === "Y9-10" ? "Foundation focus · Modules 1 & 2" : "Senior focus · Modules 2 & 5"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {band === "Y9-10"
            ? "Explain ownership, compare sectors and identify diversification. Assess evidence and a clear one-sentence explanation."
            : "Evaluate concentration and compare price with relative volume. Assess uncertainty, counter-evidence and a plan to review."}
        </p>
        <p className="mt-2 text-xs text-primary">
          ACARA v9 / QCAA curriculum mappings are draft and subject to educator review.
        </p>
      </section>
      <div className="space-y-3">
        {ROSTER.map((s) => (
          <article key={s.handle} className="rounded-lg border bg-card p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <h3 className="font-semibold">{s.handle}</h3>
              <span className="text-sm text-primary">Mastery {s.mastery}%</span>
            </div>
            <p className="mt-2 text-sm">“{s.thesis}”</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>Evidence: demonstrated</span>
              <span>· Uncertainty: acknowledged</span>
              <span>· Review: recorded</span>
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="mt-3">
                  <ClipboardList />
                  Inspect {s.handle} reasoning
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                <SheetTitle>{s.handle} · thesis & reflection</SheetTitle>
                <SheetDescription className="mt-2">
                  Fictional learner record · {band === "Y9-10" ? "Foundation" : "Senior"} assessment
                  view
                </SheetDescription>
                <section className="mt-6 space-y-3">
                  <h3 className="font-bold">One-sentence Radar thesis</h3>
                  <p className="text-sm">{s.thesis}</p>
                  <h3 className="border-t pt-4 font-bold">Post-trade reflection</h3>
                  <p className="text-sm">{s.reflection}</p>
                  <h3 className="border-t pt-4 font-bold">Assessment lens</h3>
                  <ul className="list-disc space-y-2 pl-5 text-sm">
                    <li>Separates observation from prediction</li>
                    <li>Compares sector and company evidence</li>
                    <li>Acknowledges uncertainty and revises reasoning</li>
                  </ul>
                </section>
              </SheetContent>
            </Sheet>
          </article>
        ))}
      </div>
      <DemoLeaderboard />
    </div>
  );
}
export function ParentDemo() {
  const { state } = useDemo();
  const passed = INTERACTIVE_MODULES.filter((n) => (state.scores[String(n)] ?? 0) >= 2).length;
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Parent Companion"
        intro="Device-local classroom learner · Fictional guardian review"
      />
      <section className="border-y py-4">
        <h2 className="text-xl font-bold">Read-only learning summary</h2>
        <dl className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <dt className="text-xs text-muted-foreground">Interactive lessons passed</dt>
            <dd className="font-bold">{passed}/5</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Demo XP</dt>
            <dd className="font-bold">{demoXp(state)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Diversification health</dt>
            <dd className="font-bold">{diversificationHealth(state)}/100</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Reflections saved</dt>
            <dd className="font-bold">{state.orders.filter((o) => o.review?.trim()).length}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Device-only demonstration progress, not a verified school record. Guardian access to real
          student data is not enabled.
        </p>
      </section>
      <section className="border-y py-5">
        <ShieldCheck className="size-8 text-primary" />
        <h2 className="mt-3 text-xl font-bold">A protected practice environment</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          <li>Virtual money only; no real brokerage account or deposits.</li>
          <li>End-of-day examples, mandatory trade reasoning and a 20% single-company cap.</li>
          <li>Public-facing sample leaderboards use handles, not names.</li>
          <li>Real guardian consent and state leaderboards: coming soon.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-bold">Sample consent review</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This demonstration does not collect or record valid guardian consent and does not
          authorise sharing of student information.
        </p>
        <label className="my-4 flex items-start gap-3 text-sm">
          <Checkbox
            checked={consent}
            onCheckedChange={(v) => {
              setConsent(v === true);
              setSubmitted(false);
            }}
          />
          <span>I have reviewed this fictional classroom participation example.</span>
        </label>
        <Button disabled={!consent} onClick={() => setSubmitted(true)}>
          <ShieldCheck />
          Preview acknowledgement
        </Button>
        {submitted ? (
          <p role="status" className="mt-3 text-sm font-semibold text-primary">
            Sample acknowledgement shown. No real consent has been recorded.
          </p>
        ) : null}
      </section>
      <section className="border-t pt-5">
        <GraduationCap className="size-6 text-gold-foreground" />
        <h2 className="mt-2 font-semibold">Continue the conversation</h2>
        <p className="mt-2 text-sm">
          What evidence changed your explanation? How would you describe the risk of owning one
          company versus a broad fund?
        </p>
      </section>
    </div>
  );
}
