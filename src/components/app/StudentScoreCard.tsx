import { useRef, useState } from "react";
import { Check, Download, Lock, Printer, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { TEACHERBOARD_ICONS } from "@/lib/teacherboard-icons";
import { type ScoreCard } from "@/lib/student-card";
import { printNode } from "@/lib/print-node";
import { BrandMark } from "./BrandMark";
import { Button } from "@/components/ui/button";

import { GuestLock } from "./GuestLock";
import { showcaseLocked } from "@/lib/guest-access";

import { evidenceReport, deliverPdf } from "@/lib/teacherboard-pdf";
import { useTeacherPdf } from "./useTeacherPdf";

const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", day: "numeric", month: "long", year: "numeric" });
const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"}`;

export function downloadCsv(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Circular module meter drawn on the hero. */
function Ring({ done, total }: { done: number; total: number }) {
  const r = 42; const around = 2 * Math.PI * r;
  return (
    <div className="relative grid size-28 shrink-0 place-items-center sm:size-32" role="img" aria-label={`${done} of ${total} modules completed`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--scorecard-glass)" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--gold)" strokeWidth="10" strokeLinecap="round" strokeDasharray={around} strokeDashoffset={around * (1 - done / Math.max(total, 1))} className="transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none" />
      </svg>
      <span className="absolute text-center leading-none"><span className="block text-3xl font-extrabold tabular-nums">{done}<span className="text-lg font-bold opacity-80">/{total}</span></span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider opacity-90">modules</span></span>
    </div>
  );
}

const Bar = ({ label, weight, value, tone }: { label: string; weight: string; value: number; tone: string }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold">{label} <span className="font-normal text-muted-foreground">· {weight}</span></span><span className="font-bold tabular-nums">{Math.round(value)}</span></div>
    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-secondary" aria-hidden><div className={`h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none ${tone}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
  </div>
);

export function StudentScoreCard({ card, classInfo, guest = false }: { card: ScoreCard; classInfo: { name: string; code: string }; guest?: boolean }) {
  const pdf = useTeacherPdf(evidenceReport(card, classInfo), guest);
  const certificate = useRef<HTMLElement>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const heading = "text-sm font-bold uppercase tracking-wide text-tone-violet";
  const tiles = [
    { label: "XP earned", value: card.xp.toLocaleString("en-AU"), note: card.floor ? `Floor ${card.floor.id} of 7` : "Practice XP", tone: "bg-tone-emerald-soft text-tone-emerald" },
    { label: "Modules", value: `${card.modulesPassed}/10`, note: card.modulesPassed === 10 ? "Course complete" : `${10 - card.modulesPassed} to go`, tone: "bg-tone-teal-soft text-tone-teal" },
    { label: "Class rank", value: card.rank ? ordinal(card.rank.place) : "–", note: card.rank ? `of ${card.rank.of} in class` : "Not ranked yet", tone: "bg-tone-amber-soft text-tone-amber" },
    { label: "Balanced score", value: card.score.total.toFixed(1), note: "out of 100", tone: "bg-tone-violet-soft text-tone-violet" },
  ];
  async function print() {
    if (guest) return;
    if (!certificate.current) return;
    const opened = await printNode(certificate.current, `Equitylabz certificate · ${card.handle}`);
    if (!opened) toast.error("Please allow the print window to open, then try again.");
  }
  return (
    <article className="space-y-6" aria-label={`${card.handle} score card`}>
      <header className="bg-scorecard relative overflow-hidden rounded-3xl p-5 shadow-card sm:p-7">
        <div className="grid items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <img src={TEACHERBOARD_ICONS.card} alt="" width={400} height={400} className="size-20 shrink-0 rounded-3xl border-2 border-white/40 object-contain shadow-lg sm:size-24" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-90"><Sparkles className="size-4" aria-hidden />{card.sample ? "Sample score card" : "Student score card"}</p>
            <p className="mt-1 truncate text-3xl font-extrabold tracking-tight sm:text-4xl">{card.handle}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              {card.floor ? <span className="bg-scorecard-glass rounded-full px-3 py-1">Floor {card.floor.id} · {card.floor.name}</span> : null}
              <span className="bg-scorecard-glass rounded-full px-3 py-1">{classInfo.name}</span>
              {card.certificate.earned ? <span className="text-scorecard-ink rounded-full bg-gold px-3 py-1">Course complete</span> : null}
            </div>
          </div>
          <Ring done={card.modulesPassed} total={10} />
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={`rounded-2xl p-4 ${t.tone}`}>
            <dt className="text-xs font-semibold uppercase tracking-wide">{t.label}</dt>
            <dd className="mt-1 text-3xl font-extrabold tabular-nums text-foreground">{t.value}</dd>
            <dd className="text-xs font-semibold">{t.note}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3">
        <h3 className={heading}>Modules completed</h3>
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {card.modules.map((m) => (
            <li key={m.n} className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 ${m.passed ? "border-tone-emerald/40 bg-tone-emerald-soft" : "border-dashed bg-background text-muted-foreground"}`}>
              <span className={`grid size-9 place-items-center rounded-full text-sm font-extrabold tabular-nums ${m.passed ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{m.position}</span>
              <span className={`min-w-0 text-sm font-semibold leading-snug ${m.passed ? "text-foreground" : ""}`}>{m.title}</span>
              {m.passed ? <Check className="size-5 text-tone-emerald" aria-label="Passed" /> : <Lock className="size-4" aria-label="Not passed yet" />}
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 rounded-3xl border bg-background p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <img src={TEACHERBOARD_ICONS.rank} alt="" width={400} height={400} loading="lazy" className="size-20 rounded-3xl border object-contain sm:size-24" />
        <div className="min-w-0 space-y-3">
          <div>
            <h3 className={heading}>Competition ranking</h3>
            <p className="mt-1 text-lg font-extrabold">{card.rank ? `${ordinal(card.rank.place)} of ${card.rank.of} in the class` : "Not ranked yet"}<span className="ml-2 text-sm font-semibold text-muted-foreground">Balanced Mastery {card.score.total.toFixed(1)} / 100</span></p>
          </div>
          <Bar label="Risk-adjusted return" weight="50%" value={card.score.riskReturn} tone="bg-tone-amber" />
          <Bar label="Diversification" weight="30%" value={card.score.diversification} tone="bg-tone-sky" />
          <Bar label="Mastery checks" weight="20%" value={card.score.mastery} tone="bg-tone-emerald" />
          <p className="text-xs text-muted-foreground">The same practice score the student sees on Competition — never return alone. {card.theses} trade {card.theses === 1 ? "reason" : "reasons"} written{card.portfolio ? ` · ${aud.format(card.portfolio.value)} at the last recorded close, ${card.portfolio.etfPercent.toFixed(0)}% in ETFs` : ""}.</p>
        </div>
      </section>

      <section className={`grid gap-4 rounded-3xl border p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center ${card.certificate.earned ? "border-gold bg-gold-soft" : "bg-background"}`}>
        <img src={TEACHERBOARD_ICONS.certificate} alt="" width={400} height={400} loading="lazy" className={`size-20 rounded-3xl border object-contain sm:size-24 ${card.certificate.earned ? "" : "opacity-50 grayscale"}`} />
        <div className="min-w-0 space-y-2">
          <h3 className={heading}>Completion certificate</h3>
          {card.certificate.earned ? <>
            <p className="text-lg font-extrabold text-foreground">Earned{card.certificate.date ? ` on ${longDate(card.certificate.date)}` : ""}</p>
            <p className="text-sm text-foreground">All ten Equity &amp; Market Literacy modules passed.</p>
            <Button variant="outline" aria-expanded={showCertificate} onClick={() => setShowCertificate((v) => !v)}>{showCertificate ? "Hide certificate" : "View certificate"}</Button>
          </> : <>
            <p className="text-lg font-extrabold">Not yet earned</p>
            <p className="text-sm text-muted-foreground">Unlocks when all ten modules are passed — {10 - card.modulesPassed} to go.</p>
          </>}
        </div>
      </section>

      {card.certificate.earned && showCertificate ? (
        <div className="space-y-3">
          <article ref={certificate} aria-label="Completion certificate" className="rounded-3xl border-4 border-double border-gold bg-card p-6 text-center text-foreground sm:p-10">
            <div className="flex items-start justify-between gap-4"><BrandMark size={72} />{card.sample ? <span className="rounded-md border border-tone-amber px-3 py-1 text-xs font-bold text-tone-amber">SAMPLE · NOT ISSUED</span> : <img src={TEACHERBOARD_ICONS.certificate} alt="" width={400} height={400} className="size-16 object-contain" />}</div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-tone-violet">Certificate of completion</p>
            <p className="mt-3 text-3xl font-extrabold leading-tight">Equity &amp; Market Literacy</p>
            <p className="mt-6 text-sm text-muted-foreground">Awarded to</p>
            <p className="mt-1 text-2xl font-extrabold">{card.handle}</p>
            <p className="mt-4 text-sm leading-relaxed">for passing all ten modules of the Equitylabz course{card.floor ? ` and reaching Floor ${card.floor.id}, ${card.floor.name}, of the Equity Tower` : ""}.</p>
            <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 text-sm">
              <div><dt className="text-xs text-muted-foreground">XP</dt><dd className="font-bold tabular-nums">{card.xp.toLocaleString("en-AU")}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Class</dt><dd className="font-bold">{classInfo.name}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Date</dt><dd className="font-bold">{card.certificate.date ? longDate(card.certificate.date) : "Sample"}</dd></div>
            </dl>
            <p className="mt-6 text-[11px] leading-relaxed text-muted-foreground">An Equitylabz course completion record for a practice simulation. Not a university credential, an admission entitlement or a financial qualification.</p>
          </article>
          {guest ? <GuestLock title="Certificate printing & downloading locked" /> : null}<Button disabled={guest} variant="outline" onClick={() => void print()}><Printer />Print or save as PDF</Button>
        </div>
      ) : null}

      <section className="grid gap-3 rounded-3xl border bg-background p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0"><h3 className={heading}>Evidence summary</h3><p className="mt-1 text-sm text-muted-foreground">A branded PDF of the learning evidence on this card, ready for a classroom review. Proposed partner recognition is unconfirmed.</p></div>
        <div>{guest ? <GuestLock title="Evidence download locked" /> : null}<Button disabled={showcaseLocked(guest, "evidence-export") || !pdf?.blob} variant="outline" onClick={() => { if (guest) return; if (pdf?.blob) void deliverPdf(pdf.blob, `Equitylabz-evidence-${card.handle}.pdf`); }}><Download />Download evidence (PDF)</Button>{!guest && !pdf?.blob ? <p role="status" className="mt-2 text-xs text-muted-foreground">{pdf?.error ? "Could not prepare the PDF. Reopen this card to try again." : "Preparing branded PDF…"}</p> : null}</div>
      </section>
    </article>
  );
}
