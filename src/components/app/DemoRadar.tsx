import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { quote, quadrant, QUADRANTS, SECTORS, sessionLabel } from "@/lib/demo-market";
import { Button } from "@/components/ui/button";

export function RadarDemo() {
  const { state } = useDemo();
  const [mode, setMode] = useState("holdings");
  const [replay, setReplay] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const day = replay ?? state.day;
  const codes = [...new Set([...state.watchlist, ...Object.entries(state.holdings).filter(([, qty]) => qty > 0).map(([c]) => c)])];
  const instruments = codes.flatMap((c) => { const i = quote(c, day); return i ? [i] : []; });
  const chosen = instruments.find((i) => i.code === selected) ?? instruments[0];
  return <div className="space-y-5"><PageHeader title="ASX Radar" intro="Price movement × relative volume · Describes market behaviour, never predicts it" />
    <div className="flex flex-wrap gap-2" role="group" aria-label="Radar view"><Button variant={mode === "holdings" ? "default" : "outline"} aria-pressed={mode === "holdings"} onClick={() => setMode("holdings")}>My watchlist & portfolio</Button><Button variant={mode === "sectors" ? "default" : "outline"} aria-pressed={mode === "sectors"} onClick={() => setMode("sectors")}>Sector view</Button></div>
    {mode === "sectors" ? <section><h2 className="text-xl font-bold">11 ASX sectors · sample session</h2><p className="mt-2 text-sm text-muted-foreground">Illustrative Fri 27 Nov 2026 close. Sector averages can differ from any individual company.</p><div className="mt-4 grid gap-x-6 sm:grid-cols-2">{SECTORS.map(([name, change]) => <div key={name} className="flex justify-between gap-3 border-b py-3 text-sm"><span>{name}</span><span className={`shrink-0 font-semibold ${change >= 0 ? "text-primary" : "text-destructive"}`}>{change > 0 ? "+" : ""}{change.toFixed(2)}%</span></div>)}</div><p className="mt-4 text-sm">Discussion: Information Technology led this sample session. What evidence would distinguish a broad rotation from a move in just a few companies?</p></section> : <>
      <div className="flex flex-wrap justify-between gap-3 border-y py-3 text-sm"><p>Sample session: <strong>{sessionLabel(day)}</strong></p><span className="text-muted-foreground">{instruments.length} watched / held instruments</span></div>
      {instruments.length ? <>
        <svg viewBox="0 0 680 420" role="img" aria-label="Four-quadrant price and relative-volume chart of your watched and held instruments" className="w-full rounded-lg border bg-card text-primary">
          <rect x="55" y="30" width="285" height="165" fill="var(--gold-soft)" /><rect x="340" y="30" width="285" height="165" fill="var(--secondary)" /><rect x="55" y="195" width="285" height="165" fill="var(--muted)" /><rect x="340" y="195" width="285" height="165" fill="var(--background)" />
          <path d="M55 195H625M340 30V360" stroke="var(--muted-foreground)" strokeDasharray="4 4" />
          <g fill="var(--muted-foreground)" fontSize="11"><text x="70" y="49">Low-Volume Drift</text><text x="354" y="49">High-Conviction Expansion</text><text x="70" y="345">Orderly Consolidation</text><text x="354" y="345">Heavy Selling Pressure</text><text x="235" y="400">Relative volume → (1× = comparison average)</text><text x="17" y="230" transform="rotate(-90 17 230)">Daily price change (%) →</text><text x="325" y="378">1×</text><text x="37" y="199">0</text><text x="32" y="80">+3</text><text x="32" y="320">−3</text></g>
          {instruments.map((i, index) => { const x = 55 + Math.min(2, i.volume) * 285; const y = 195 - Math.max(-3.5, Math.min(3.5, i.change)) * 38; return <g key={i.code}><circle cx={x} cy={y} r={i.code === chosen?.code ? 9 : 6} fill={i.change >= 0 ? "var(--primary)" : "var(--destructive)"} opacity={i.code === chosen?.code ? 1 : .65} /><text x={x + (index % 2 ? -8 : 10)} y={y + (index % 2 ? 20 : -10)} textAnchor={index % 2 ? "end" : "start"} fill="var(--foreground)" fontSize="11">{i.code}</text></g>; })}
        </svg>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Inspect instrument">{instruments.map((i) => <Button key={i.code} size="sm" variant={chosen?.code === i.code ? "secondary" : "outline"} aria-pressed={chosen?.code === i.code} onClick={() => setSelected(i.code)}>{i.code}</Button>)}</div>
        {chosen ? <section className="border-y py-4"><h2 className="font-bold">{chosen.code} · {quadrant(chosen.change, chosen.volume)}</h2><p className="mt-2 text-sm">{chosen.change > 0 ? "+" : ""}{chosen.change}% daily change · {chosen.volume}× relative volume · {chosen.sector}</p><p className="mt-2 text-sm text-muted-foreground">What company disclosure or sector evidence would support—or challenge—your explanation?</p></section> : null}
      </> : <section className="border-y py-8"><h2 className="text-xl font-bold">Choose your first three companies</h2><p className="my-3 text-sm text-muted-foreground">Your Radar includes only watched or held instruments. Add BHP, CBA and CSL to compare different sectors.</p><Button asChild><Link to="/watchlist">Open Watchlist<ArrowRight /></Link></Button></section>}
      <section><label htmlFor="radar-replay" className="block font-semibold">Illustrative replay · {sessionLabel(day)}</label><input id="radar-replay" type="range" min="0" max={Math.max(state.day, 4)} step="1" value={day} onChange={(e) => setReplay(Number(e.target.value))} className="mt-3 w-full accent-primary" /><div className="flex justify-between text-xs text-muted-foreground"><span>{sessionLabel(0)}</span><span>{sessionLabel(Math.max(state.day, 4))}</span></div><p className="mt-2 text-xs text-muted-foreground">A fictional sequence for comparing quadrant changes—not observed history or a forecast. Replay does not advance portfolio orders.</p><Button variant="ghost" size="sm" className="mt-2" onClick={() => setReplay(null)}>Return to portfolio session</Button></section>
    </>}
    <section className="border-t pt-4"><h2 className="font-semibold">Reading the quadrants</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{QUADRANTS.map((q, i) => <div key={q} className="text-sm"><h3 className="font-semibold text-primary">{q}</h3><p className="mt-1 text-muted-foreground">{["Rising price · above-average volume", "Rising price · below-average volume", "Falling price · below-average volume", "Falling price · above-average volume"][i]}</p></div>)}</div><Button asChild variant="outline" className="mt-4"><Link to="/equityed">Explore Module 5<ArrowRight /></Link></Button></section>
  </div>;
}