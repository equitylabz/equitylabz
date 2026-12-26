import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { Award, Briefcase, CalendarCheck, Lightbulb } from "lucide-react";
import floor1 from "@/assets/tower-icons/floor-1.webp.asset.json";
import floor2 from "@/assets/tower-icons/floor-2.webp.asset.json";
import floor3 from "@/assets/tower-icons/floor-3.webp.asset.json";
import floor4 from "@/assets/tower-icons/floor-4.webp.asset.json";
import floor5 from "@/assets/tower-icons/floor-5.webp.asset.json";
import floor6 from "@/assets/tower-icons/floor-6.webp.asset.json";
import floor7 from "@/assets/tower-icons/floor-7.webp.asset.json";
import { LANDING_FLOORS, POSITION_LIMIT, STAMP_TOTAL, THESES, bankerVerdict, compoundWeekly, insideGuardrail, penthouseEarned } from "@/lib/landing-tower";
import { useStamps } from "./stamps";

type FloorProps = {
  id: string;
  mark: string;
  kicker: string;
  tone: string;
  title: string;
  tagline?: string;
  lede: ReactNode;
  meta?: string[];
  icon?: string;
  decor?: ReactNode;
  children: ReactNode;
};

function Floor({ id, mark, kicker, tone, title, tagline, lede, meta, icon, decor, children }: FloorProps) {
  return (
    <section id={id} className="lt-section lt-floor" aria-labelledby={`${id}-title`}>
      {decor ?? <span className="lt-watermark" aria-hidden="true">{mark}</span>}
      <motion.div className="lt-wrap" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <p className="lt-kicker" style={{ color: `var(${tone})` }}>{kicker}</p>
        <div className="lt-head">
          <div className="lt-headline">
            <h2 id={`${id}-title`}>{title}</h2>
            {tagline && <span className="lt-num">{tagline}</span>}
          </div>
          {icon && <img className="lt-icon" src={icon} alt="" width={104} height={104} loading="lazy" />}
        </div>
        <p className="lt-lede">{lede}</p>
        {meta && <ul className="lt-meta">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
        {children}
      </motion.div>
    </section>
  );
}

function Try({ title, sample, gate, feedback, bad, children }: { title: string; sample?: boolean; gate: string; feedback: string; bad?: boolean; children: ReactNode }) {
  return (
    <div className="lt-try">
      <h3>{title} {sample && <span className="lt-tag">Sample</span>}</h3>
      {children}
      <p className={`lt-feedback${bad ? " lt-bad" : ""}`} aria-live="polite">{feedback}</p>
      <div className="lt-gate"><b>Evidence gate</b>{gate}</div>
    </div>
  );
}

function ChipPick({ floor, title, options, gate }: { floor: number; title: string; options: string[]; gate: string }) {
  const { collect } = useStamps();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <Try title={title} gate={gate} feedback={sel === null ? "" : "Good choice — that is exactly where the evidence starts."}>
      <div className="lt-chips">
        {options.map((o, i) => (
          <button key={o} type="button" className={`lt-chip${sel === i ? " lt-sel" : ""}`} aria-pressed={sel === i} onClick={() => { setSel(i); collect(floor); }}>{o}</button>
        ))}
      </div>
    </Try>
  );
}

const WATCH = [
  { code: "BHP", label: "Commodities cycle", text: "Watching: iron-ore demand and China steel cycle." },
  { code: "VAS", label: "Whole-market ETF", text: "Watching: broad Australian market in one holding." },
  { code: "CSL", label: "Healthcare growth", text: "Watching: healthcare growth and research pipeline." },
];
function TellerTry() {
  const { collect } = useStamps();
  const [done, setDone] = useState<string[]>([]);
  const add = (code: string) => {
    if (done.includes(code)) return;
    const next = [...done, code];
    setDone(next);
    if (next.length === WATCH.length) collect(2);
  };
  const feedback = done.length === 0 ? "" : done.length === WATCH.length ? "Watchlist complete — every name carries a reason." : `${done.length} of ${WATCH.length} reasons written.`;
  return (
    <Try title="Try this — give each sample holding a reason" sample gate="A watchlist where every entry carries a written reason." feedback={feedback}>
      <div className="lt-watch">
        {WATCH.map((w) => (
          <div key={w.code} className="lt-row">
            <span className="lt-tick">{w.code}</span>
            <span className="lt-why">{done.includes(w.code) ? w.text : "Why watch it?"}</span>
            <button type="button" className={`lt-chip${done.includes(w.code) ? " lt-sel" : ""}`} aria-pressed={done.includes(w.code)} onClick={() => add(w.code)}>{w.label}</button>
          </div>
        ))}
      </div>
    </Try>
  );
}

function BankerTry() {
  const { collect } = useStamps();
  const [percent, setPercent] = useState(10);
  const [thesis, setThesis] = useState<number | null>(null);
  const verdict = bankerVerdict(thesis, percent);
  const ok = insideGuardrail(percent);
  useEffect(() => { if (verdict === "pass") collect(3); }, [verdict, collect]);
  const feedback = verdict === "hype" ? "That is hype, not a thesis — pick evidence you could defend." : verdict === "pass" ? "Thesis on record, size inside guardrails. That is Banker discipline." : "";
  return (
    <Try title="Try this — set a position size" gate="A thesis on record, with position size inside the guardrails." feedback={feedback} bad={verdict === "hype"}>
      <label htmlFor="lt-alloc" className="lt-label">Share of practice portfolio in one company</label>
      <input id="lt-alloc" type="range" min={0} max={60} step={5} value={percent} onChange={(e) => setPercent(Number(e.target.value))} />
      <div className="lt-read">{percent}% <small className={ok ? "" : "lt-warn"}>{ok ? `Inside the ${POSITION_LIMIT}% guardrail.` : `Over the ${POSITION_LIMIT}% guardrail — the Banker floor blocks this.`}</small></div>
      <p className="lt-label" id="lt-thesis-label" style={{ marginTop: "1.2rem" }}>Your thesis, before any trade</p>
      <div className="lt-chips" role="group" aria-labelledby="lt-thesis-label">
        {THESES.map((t, i) => (
          <button key={t.text} type="button" className={`lt-chip lt-block${thesis === i ? " lt-sel" : ""}`} aria-pressed={thesis === i} onClick={() => setThesis(i)}>{t.text}</button>
        ))}
      </div>
    </Try>
  );
}

const SECTORS = [
  { code: "MAT", left: "76%", top: "24%", note: "Materials — leading: rising price on heavy volume. Analysts ask what is driving it, and whether it can last." },
  { code: "HLT", left: "30%", top: "34%", note: "Healthcare — improving: volume building before price follows. Worth watching, not chasing." },
  { code: "UTL", left: "26%", top: "74%", note: "Utilities — lagging: quiet price, quiet volume. Defensive, and currently out of favour." },
  { code: "ENG", left: "70%", top: "68%", note: "Energy — weakening: price still high, volume fading. Momentum may be tiring." },
];
function LensTry() {
  const { collect } = useStamps();
  const [sel, setSel] = useState<string | null>(null);
  const note = SECTORS.find((s) => s.code === sel)?.note ?? "";
  return (
    <Try title="Try this — tap a sector on the Lens" sample gate="Place a sector in its quadrant and defend the placement with evidence." feedback={note}>
      <div className="lt-quad">
        <span className="lt-qlab" style={{ top: 0, right: 0 }}>Leading</span>
        <span className="lt-qlab" style={{ top: 0, left: 0 }}>Improving</span>
        <span className="lt-qlab" style={{ bottom: 0, left: 0 }}>Lagging</span>
        <span className="lt-qlab" style={{ bottom: 0, right: 0 }}>Weakening</span>
        {SECTORS.map((s) => (
          <button key={s.code} type="button" className={`lt-dot${sel === s.code ? " lt-sel" : ""}`} style={{ left: s.left, top: s.top }} aria-pressed={sel === s.code} aria-label={`Inspect sample sector ${s.code}`} onClick={() => { setSel(s.code); collect(4); }}>{s.code}</button>
        ))}
      </div>
      <div className="lt-axis"><span>← relative volume →</span><span>price change ↑</span></div>
    </Try>
  );
}

const SHAPES = [
  { label: "Balanced", bars: [90, 45, 25], note: "Balanced shape: broad ETFs first, measured single companies, cash in reserve." },
  { label: "Bold", bars: [40, 105, 10], note: "Company-heavy: exciting, but one bad pick dominates. Guardrails would push back." },
  { label: "Cautious", bars: [60, 20, 80], note: "Cash-heavy: safe from falls, exposed to inflation quietly eroding value." },
] as const;
function ShapeTry() {
  const { collect } = useStamps();
  const [sel, setSel] = useState<number | null>(null);
  const shape = (sel === null ? undefined : SHAPES[sel]) ?? SHAPES[0];
  return (
    <Try title="Try this — choose a portfolio shape" gate="A diversified practice portfolio with the shape explained in writing." feedback={sel === null ? "" : shape.note}>
      <div className="lt-shapes">
        <div className="lt-shape"><i className="lt-bar" style={{ height: shape.bars[0] }} />ETFs</div>
        <div className="lt-shape"><i className="lt-bar lt-gold" style={{ height: shape.bars[1] }} />Companies</div>
        <div className="lt-shape"><i className="lt-bar lt-green" style={{ height: shape.bars[2] }} />Cash</div>
      </div>
      <div className="lt-chips">
        {SHAPES.map((s, i) => (
          <button key={s.label} type="button" className={`lt-chip${sel === i ? " lt-sel" : ""}`} aria-pressed={sel === i} onClick={() => { setSel(i); collect(5); }}>{s.label}</button>
        ))}
      </div>
    </Try>
  );
}

const MAX_YEARS = 40;
const CURVE_TOP = compoundWeekly(MAX_YEARS);
const curveX = (y: number) => (y / MAX_YEARS) * 400;
const curveY = (value: number) => 104 - (value / CURVE_TOP) * 96;
const GROWTH = Array.from({ length: MAX_YEARS + 1 }, (_, y) => `${curveX(y).toFixed(1)},${curveY(y === 0 ? 0 : compoundWeekly(y)).toFixed(1)}`).join(" ");
function CompoundTry() {
  const { collect } = useStamps();
  const [years, setYears] = useState(10);
  const [moved, setMoved] = useState(false);
  const value = compoundWeekly(years);
  return (
    <Try title="Try this — stretch the horizon" gate="Explain compounding and why starting early beats starting big." feedback={moved ? "Notice the curve bend — time does the heavy lifting." : ""}>
      <label htmlFor="lt-years" className="lt-label">Years of $20/week practice saving, illustrative 5% p.a.</label>
      <input id="lt-years" type="range" min={1} max={MAX_YEARS} step={1} value={years} onChange={(e) => { setYears(Number(e.target.value)); setMoved(true); collect(6); }} />
      <div className="lt-read">{years} {years === 1 ? "year" : "years"} → ${value.toLocaleString("en-AU")} illustrative</div>
      <svg className="lt-curve" viewBox="0 0 400 110" preserveAspectRatio="none" role="img" aria-label="Illustrative curve: growth bends upward as the years stretch out">
        <line x1="0" y1="104" x2={curveX(MAX_YEARS)} y2={curveY(20 * 52 * MAX_YEARS)} stroke="var(--lt-lavline)" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
        <polyline points={GROWTH} fill="none" stroke="var(--lt-green)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <line x1={curveX(years)} y1="0" x2={curveX(years)} y2="110" stroke="var(--lt-velvet)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="lt-note">Green line: illustrative balance. Dashed line: amount put in. Illustration with a fixed assumed return. Real markets vary; this is not a prediction or advice.</p>
    </Try>
  );
}

const PILLARS = [
  { icon: Lightbulb, title: "Initiative", text: "Questions asked and watchlists built without being told." },
  { icon: Award, title: "Mastery", text: "Quadrants read, theses defended, guardrails respected." },
  { icon: CalendarCheck, title: "Commitment", text: "A full season of dated decisions, reviewed honestly." },
  { icon: Briefcase, title: "Business acumen", text: "Companies understood as businesses, not tickers." },
];
function Penthouse() {
  const { stamps, collect, rideTo } = useStamps();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: "some" });
  const others = stamps.filter((n) => n !== 7).length;
  useEffect(() => { if (seen && penthouseEarned(others)) collect(7); }, [seen, others, collect]);
  return (
    <div ref={ref}>
      <div className="lt-evidence">
        {PILLARS.map((p) => <div key={p.title}><b><p.icon size={18} aria-hidden="true" />{p.title}</b>{p.text}</div>)}
      </div>
      <div className="lt-passport">
        <span className="lt-tag">Golden passport</span>
        <h3>Your stamps from the ride</h3>
        <p>Complete each floor's try-this to collect its stamp. <span data-testid="stamp-count">{stamps.length} of {STAMP_TOTAL} collected.{stamps.length === STAMP_TOTAL ? " Passport complete — penthouse earned." : ""}</span></p>
        <div className="lt-stamps">
          {LANDING_FLOORS.map((f) => {
            const got = stamps.includes(f.n);
            return (
              <motion.div key={f.id} className={`lt-stamp${got ? " lt-got" : ""}`} initial={false} animate={got ? { rotate: -3, scale: [1.35, 1] } : { rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
                <b>{f.label}</b>{f.name}
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="lt-cta-row" style={{ justifyContent: "flex-start" }}>
        <button type="button" className="lt-btn lt-btn-gold" onClick={() => rideTo("pilot")}>Book a school pilot</button>
        <button type="button" className="lt-btn lt-btn-cream" onClick={() => rideTo("lobby")}>Ride again</button>
      </div>
    </div>
  );
}

function Sunrise() {
  return (
    <>
      <motion.div className="lt-sun" aria-hidden="true" initial={{ y: 120, opacity: 0.3 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.6, ease: "easeOut" }} />
      <svg className="lt-skyline" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 120V70h60V40h50v40h40V20h70v60h50V50h60v30h40V10h80v70h60V45h50v35h70V30h60v50h50V60h70v20h60V25h70v55h50V55h60v65z" />
      </svg>
    </>
  );
}

export function LandingFloors() {
  return (
    <>
      <Floor id="ground" mark="G" kicker="Ground floor" tone="--lt-golddeep" title="The Classroom" meta={["Teacher-led launch", "Practice money only", "Evidence from day one"]}
        lede={<>Every ride starts where students already are. The campaign film plays on the big screen, laptops open, and one question hangs in the air: <em>what actually moves a market — and how would you prove you understand it?</em></>}>
        <ChipPick floor={0} title="Try this — pick your starting question" options={["Why did that share move?", "What is a sector?", "How do ETFs work?"]} gate="Choose a question and say what evidence would answer it." />
      </Floor>
      <Floor id="f1" mark="1" kicker="Floor 1 · 0 XP" tone="--lt-greendeep" title="Junior Cadet" tagline="first day on the job" icon={floor1.url} meta={["Who works here: new starters", "Pathway: cadetships & traineeships"]}
        lede="Cadets learn what a company is, what a share represents, and why prices move — starting with businesses they already know from everyday life.">
        <ChipPick floor={1} title="Try this — pick a company you know" options={["A supermarket", "A bank", "An airline", "A phone network"]} gate="Name what the company sells, who buys it, and one thing that could change its fortunes." />
      </Floor>
      <Floor id="f2" mark="2" kicker="Floor 2 · 150 XP" tone="--lt-blue" title="Teller" tagline="the watchlist floor" icon={floor2.url} meta={["Who works here: customer & branch teams", "Pathway: banking & finance certificates"]}
        lede="Tellers build a watchlist — but every name on it needs a reason. No reason, no listing. Watching with intent is the first investing skill.">
        <TellerTry />
      </Floor>
      <Floor id="f3" mark="3" kicker="Floor 3 · 350 XP" tone="--lt-golddeep" title="Banker" tagline="thesis before trade" icon={floor3.url} meta={["Who works here: relationship bankers", "Pathway: commerce & finance degrees"]}
        lede="Bankers never trade on a hunch. A written thesis comes first, and guardrails keep any single bet from sinking the portfolio: no holding above 20%, and ETFs around 40% of the whole.">
        <BankerTry />
      </Floor>
      <Floor id="f4" mark="4" kicker="Floor 4 · 650 XP · ASX Radar opens" tone="--lt-gold2" title="Analyst" tagline="through the Rotation Lens" icon={floor4.url} meta={["Who works here: equity analysts", "Pathway: economics, data & research"]}
        lede="This is where the Radar switches on. Analysts read sector rotation on a quadrant — price change against relative volume — and learn to tell leadership from noise. Sample sectors below; tap one to inspect it.">
        <LensTry />
      </Floor>
      <Floor id="f5" mark="5" kicker="Floor 5 · 1,000 XP" tone="--lt-violetdeep" title="Investor" tagline="shape of a portfolio" icon={floor5.url} meta={["Who works here: portfolio & advice teams", "Pathway: financial planning & funds"]}
        lede="Investors think in shapes, not single stocks. Broad ETFs, a few considered companies, cash kept in reserve — diversification you can see.">
        <ShapeTry />
      </Floor>
      <Floor id="f6" mark="6" kicker="Floor 6 · 1,400 XP" tone="--lt-greendeep" title="Wealth Planner" tagline="time is the asset" icon={floor6.url} meta={["Who works here: wealth & retirement planners", "Pathway: advice, superannuation & tax"]}
        lede="Planners show students their greatest advantage: time. Small, regular practice contributions compound — the horizon matters more than the starting amount. Illustrative only, not a forecast.">
        <CompoundTry />
      </Floor>
      <Floor id="f7" mark="7" kicker="Floor 7 · 1,850 XP · Penthouse" tone="--lt-sunkick" title="Portfolio Manager" tagline="sunrise over the evidence" icon={floor7.url} decor={<Sunrise />}
        lede="Promotion is earned with evidence, not luck. Performance wins badges; the portfolio of proof — initiative, mastery, commitment, business acumen — wins the penthouse.">
        <Penthouse />
      </Floor>
    </>
  );
}

