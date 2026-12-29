import { useRef, useState } from "react";
import { Award, Check, Circle, Printer, Shield, GraduationCap } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { BrandMark } from "./BrandMark";
import { pathwayProgress } from "@/lib/education-ecosystem";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import { GuestLock } from "./GuestLock";

export function JcuCredentialModal({ requireDefense = false, defenseSubmitted = false }: { requireDefense?: boolean; defenseSubmitted?: boolean }) {
  const { state, guest } = useDemo();
  const certificateRef = useRef<HTMLElement>(null);
  const [printError, setPrintError] = useState("");
  async function printCertificate() {
    if (guest) return;
    const certificate = certificateRef.current;
    if (!certificate) return;
    const popup = window.open("", "_blank", "width=900,height=1000");
    if (!popup) { setPrintError("Please allow a print window to open, then try again."); return; }
    setPrintError("");
    popup.document.title = "Equitylabz — SAMPLE certificate, not issued";
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => popup.document.head.appendChild(node.cloneNode(true)));
    const printStyle = popup.document.createElement("style");
    printStyle.textContent = "body { margin: 0; padding: 24px; background: var(--card); } .sample-certificate { max-width: 760px; margin: 0 auto; break-inside: avoid; } @media print { body { padding: 0; } }";
    popup.document.head.appendChild(printStyle);
    popup.document.body.appendChild(certificate.cloneNode(true));
    await Promise.all(Array.from(popup.document.images).map((image) => image.decode().catch(() => undefined)));
    await popup.document.fonts.ready;
    popup.focus();
    popup.print();
  }
  const [sample, setSample] = useState(false);
  const [previewDate, setPreviewDate] = useState("");
  const progress = pathwayProgress(state);
  const shown = sample && guest ? { completed: 10, mastery: 90, theses: 3, diversification: 84, eligible: true } : progress;
  const unlocked = shown.eligible && (!requireDefense || defenseSubmitted);
  return <Dialog onOpenChange={(open) => { if (open) setPreviewDate(new Date().toLocaleDateString("en-AU", { timeZone: "Australia/Brisbane", dateStyle: "long" })); else setSample(false); }}>
    <DialogTrigger asChild><Button variant="outline"><Award />Learning pathway & certificate</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto">
      <DialogTitle className="pr-6 leading-snug">Equity & Market Literacy · learning pathway</DialogTitle>
      <DialogDescription>Equitylabz demonstration only. Not an issued or verifiable university micro-credential. Proposed university partner: no agreement confirmed.</DialogDescription>
      {guest ? <div className="flex items-center justify-between gap-4 border-y py-3"><Label htmlFor="sample-certificate-toggle" className="text-sm">Demo preview: unlock sample certificate</Label><Switch id="sample-certificate-toggle" checked={sample} onCheckedChange={setSample} /></div> : null}
      {sample && guest ? <p role="status" className="text-xs font-semibold text-tone-amber">Sample scores only; your learning progress and XP are unchanged.</p> : null}
      <Tabs defaultValue="criteria"><TabsList className="grid w-full grid-cols-3"><TabsTrigger value="criteria">Requirements</TabsTrigger><TabsTrigger value="certificate">Certificate</TabsTrigger><TabsTrigger value="verification">Verification</TabsTrigger></TabsList>
        <TabsContent value="criteria" className="mt-4 space-y-4"><h3 className="flex items-center gap-2 font-bold"><GraduationCap className="size-5 text-tone-teal" />Proposed completion criteria</h3>
          {[{ label: "Pass all ten modules", value: `${shown.completed}/10 passed`, met: shown.completed === 10 }, { label: "At least 75% average mastery", value: `${Math.round(shown.mastery)}% across ten checks`, met: shown.mastery >= 75 }, { label: "At least three logged Radar theses", value: `${shown.theses} logged`, met: shown.theses >= 3 }, { label: "Diversification health at least 70", value: `${shown.diversification}/100`, met: shown.diversification >= 70 }].map((c) => <div key={c.label} className="flex items-center gap-3 border-b py-3"><span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${c.met ? "bg-tone-emerald-soft text-tone-emerald" : "bg-muted text-muted-foreground"}`}>{c.met ? <Check className="size-4" /> : <Circle className="size-4" />}</span><div className="min-w-0"><p className="text-sm font-semibold">{c.label}</p><p className="text-xs text-muted-foreground">{c.value} · {c.met ? "Met" : "Not yet met"}</p></div></div>)}
          {requireDefense ? <div className="flex items-center gap-3 border-b py-3"><span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${defenseSubmitted ? "bg-tone-emerald-soft text-tone-emerald" : "bg-muted text-muted-foreground"}`}>{defenseSubmitted ? <Check className="size-4" /> : <Circle className="size-4" />}</span><div><p className="text-sm font-semibold">Portfolio defense submitted</p><p className="text-xs text-muted-foreground">{defenseSubmitted ? "Submitted" : "Not yet submitted"} · Proposed competition pathway requirement</p></div></div> : null}
          <p role="status" className="text-sm font-semibold text-tone-teal">{unlocked ? "Draft learning criteria met — sample certificate available." : "Keep learning and reflecting to meet the draft criteria."}</p>
          <p className="text-xs text-muted-foreground">Completion means passing a three-question mastery check at 2/3 or better. Mastery uses best attempts across all ten modules; unattempted checks count as zero. Five-question kit assessments are separate. No formal credit is awarded.</p>
          <div className="border-t pt-4"><h3 className="font-bold">Proposed partner pathways</h3><p className="mt-2 text-sm text-muted-foreground">A proposed university partner would require a confirmed agreement and approved assessment. No formal recognition or admission entitlement is granted.</p></div>
        </TabsContent>
        <TabsContent value="certificate" className="mt-4 space-y-4">{unlocked ? <>
          <article ref={certificateRef} className="sample-certificate border-2 border-tone-teal bg-card p-5 sm:p-8" aria-label="Sample certificate"><div className="flex flex-wrap items-start justify-between gap-4"><BrandMark size={72} /><span className="rounded-sm border border-tone-amber px-3 py-1 text-xs font-bold text-tone-amber">SAMPLE · NOT ISSUED</span></div><p className="mt-6 text-xs font-semibold uppercase text-tone-teal">Equitylabz learning record</p><h3 className="mt-3 text-3xl font-bold leading-tight">Equity & Market Literacy</h3><p className="mt-5 text-sm text-muted-foreground">Demonstration learner</p><p className="mt-1 text-xl font-bold">Classroom Participant</p><dl className="mt-6 grid grid-cols-2 gap-4 border-y py-4 text-sm"><div><dt className="text-xs text-muted-foreground">Sample record ID</dt><dd className="mt-1 break-all font-mono font-semibold">DEMO-EQ-0001</dd></div><div><dt className="text-xs text-muted-foreground">Preview date · not issue date</dt><dd className="mt-1 font-semibold">{previewDate}</dd></div><div><dt className="text-xs text-muted-foreground">Modules passed</dt><dd className="mt-1 font-semibold">{shown.completed}/10</dd></div><div><dt className="text-xs text-muted-foreground">Mastery</dt><dd className="mt-1 font-semibold">{Math.round(shown.mastery)}%</dd></div></dl><h4 className="mt-5 text-sm font-semibold">Learning areas demonstrated in this preview</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm"><li>ASX price, volume and evidence analysis</li><li>ETF diversification and risk awareness</li><li>Ethical decisions and reflective practice</li></ul><p className="mt-6 border-t pt-4 text-xs font-semibold text-tone-amber">NOT AN ISSUED CREDENTIAL · No partner endorsement or admission entitlement. Fictional preview, not independent verification.</p></article>
          {guest ? <GuestLock title="Certificate printing & downloading locked" /> : null}<Button disabled={guest} variant="outline" onClick={printCertificate}><Printer />Print sample / save as PDF</Button>{printError ? <p role="alert" className="text-sm text-destructive">{printError}</p> : null}
        </> : <div className="border-y py-8 text-center"><Award className="mx-auto size-8 text-tone-amber" /><h3 className="mt-3 font-bold">Sample certificate not unlocked</h3><p className="mt-2 text-sm text-muted-foreground">The Requirements tab shows your remaining draft criteria.{guest ? " The demo preview switch displays a fictional completed example." : " Complete the learning criteria to preview your sample record."}</p></div>}</TabsContent>
        <TabsContent value="verification" className="mt-4 space-y-4"><Shield className="size-8 text-tone-sky" /><h3 className="text-lg font-bold">Verification status: not issued</h3><dl className="divide-y text-sm">{[["Issuer", "No credential issuer has been confirmed"], ["Record", "DEMO-EQ-0001 · reusable sample ID, not a unique credential"], ["University recognition", "Proposed university partner: no agreement confirmed"], ["Identity & guardian checks", "Not verified in this demonstration"], ["Source", sample && guest ? "Fictional completed preview" : "Device-local simulation learning state"]].map(([label, value]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]"><dt className="font-semibold">{label}</dt><dd className="text-muted-foreground">{value}</dd></div>)}</dl><p className="text-sm text-muted-foreground">A formal credential needs a confirmed issuer, approved assessment criteria and a secure verification register. This view is a demonstration, not proof of qualification.</p></TabsContent>
      </Tabs>
    </DialogContent>
  </Dialog>;
}
