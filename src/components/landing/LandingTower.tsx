import { Link } from "@tanstack/react-router";
import { LEGAL_PAGES } from "@/lib/legal";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, Pause, Play } from "lucide-react";
import logoAsset from "@/assets/equitylabz-logo-transparent.png.asset.json";
import { LANDING_FLOORS } from "@/lib/landing-tower";
import { StampContext } from "./stamps";
import { LandingFloors } from "./LandingFloors";
import { LandingAfter } from "./LandingAfter";

const FILM = [
  { big: <>Equity<span className="lt-green-text">labz</span></>, mid: <>Learn it. <em className="lt-gold-text">Practise it.</em> Own it.</>, small: "Seven floors. One evidence portfolio." },
  { big: <>Learn it.</>, mid: <>Ten modules, <em className="lt-gold-text">led by your teacher</em></>, small: "Concepts arrive when the floor needs them." },
  { big: <em className="lt-gold-text">Practise it.</em>, mid: <>A practice portfolio. <span className="lt-green-text">No real money.</span></>, small: "Dated end-of-day data, never live prices." },
  { big: <>Own it.</>, mid: <>Evidence at <em className="lt-gold-text">every floor</em></>, small: "Promotion is earned, not guessed." },
];

function XpCounter({ value, instant }: { value: number; instant: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const shown = useRef(0);
  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: instant ? 0 : 0.6,
      onUpdate: (v) => {
        shown.current = v;
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-AU");
      },
    });
    return () => controls.stop();
  }, [value, instant]);
  return <b ref={ref}>0</b>;
}

function Half() {
  return (
    <div className="lt-logo-half">
      <div className="lt-medallion">
        <img src={logoAsset.url} alt="" width={320} height={320} fetchPriority="high" />
      </div>
      <div className="lt-logo-sub">Equity Tower</div>
    </div>
  );
}

export function LandingTower() {
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [floor, setFloor] = useState(0);
  const floorRef = useRef(-1);
  const [stamps, setStamps] = useState<readonly number[]>([]);
  const stampsRef = useRef<readonly number[]>([]);
  const [ding, setDing] = useState<{ id: number; text: string } | null>(null);
  const dingTimer = useRef<number | undefined>(undefined);
  const dingId = useRef(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [scene, setScene] = useState(0);
  const paused = userPaused ?? reduce;

  const say = useCallback((text: string) => {
    dingId.current += 1;
    setDing({ id: dingId.current, text: `Ding — ${text}` });
    window.clearTimeout(dingTimer.current);
    dingTimer.current = window.setTimeout(() => setDing(null), 2600);
  }, []);
  useEffect(() => () => window.clearTimeout(dingTimer.current), []);

  const collect = useCallback((n: number) => {
    if (stampsRef.current.includes(n)) return;
    stampsRef.current = [...stampsRef.current, n];
    setStamps(stampsRef.current);
    const f = LANDING_FLOORS[n];
    if (f) say(`Stamp collected — ${f.name} ✓`);
  }, [say]);

  // The lift ride: scripted so a ride always arrives, and stops the moment the visitor scrolls themselves.
  const ride = useRef<{ stop: () => void } | null>(null);
  const rideTo = useCallback((id: string) => {
    setOpen(true);
    const el = document.getElementById(id);
    if (!el) return;
    ride.current?.stop();
    const from = window.scrollY;
    const target = Math.max(0, Math.round(el.getBoundingClientRect().top + from));
    if (reduce) {
      window.scrollTo(0, target);
      return;
    }
    ride.current = animate(from, target, {
      duration: Math.min(1.8, 0.6 + Math.abs(target - from) / 4000),
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => window.scrollTo(0, v),
    });
  }, [reduce]);
  useEffect(() => {
    const stop = () => ride.current?.stop();
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  const openDoors = () => {
    setOpen(true);
    say("Welcome to the Equity Tower lobby");
  };

  // Scroll-synced tower: each floor lights as it crosses the middle of the screen.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      for (const f of LANDING_FLOORS) {
        ScrollTrigger.create({
          trigger: `#${f.id}`,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (!self.isActive || floorRef.current === f.n) return;
            floorRef.current = f.n;
            setFloor(f.n);
            setOpen(true);
            say(f.announce);
          },
        });
      }
      ScrollTrigger.create({
        trigger: "#ground",
        start: "top bottom",
        endTrigger: "#f7",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => railRef.current?.style.setProperty("--lt-rise", self.progress.toFixed(3)),
      });
      if (!still) {
        gsap.utils.toArray<HTMLElement>(".lt-watermark").forEach((el) => {
          gsap.fromTo(el, { yPercent: 35 }, { yPercent: -35, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [say]);

  // Campaign film placeholder: advances only while playing and the doors are open.
  useEffect(() => {
    if (paused || !open) return;
    const t = window.setInterval(() => setScene((s) => (s + 1) % FILM.length), 3200);
    return () => window.clearInterval(t);
  }, [paused, open]);

  const api = useMemo(() => ({ stamps, collect, rideTo }), [stamps, collect, rideTo]);
  const film = FILM[scene] ?? FILM[0];
  const doorMove = { duration: 1.5, ease: [0.65, 0, 0.25, 1] as const };

  return (
    <MotionConfig reducedMotion="user">
      <StampContext.Provider value={api}>
        <div ref={rootRef} className="lt">
          <nav ref={railRef} className={`lt-tower${floor === 7 ? " lt-blaze" : ""}`} aria-label="Equity Tower floors">
            <div className="lt-beacon" />
            <div className="lt-roof">EQUITY<br />TOWER</div>
            {[...LANDING_FLOORS].reverse().map((f) => (
              <button
                key={f.id}
                type="button"
                className={`lt-tfloor${f.n === floor ? " lt-now" : f.n < floor ? " lt-done" : ""}`}
                aria-label={`Ride to ${f.name}`}
                aria-current={f.n === floor ? "true" : undefined}
                onClick={() => rideTo(f.id)}
              >
                <span className="lt-shaft">{f.n === floor && <motion.span layoutId="lt-cabin" className="lt-cabin" data-testid="lift-cabin" transition={{ type: "spring", stiffness: 260, damping: 30 }} />}</span>
                <span>{f.label}</span>
                <span className="lt-win"><i /><i /><i /></span>
              </button>
            ))}
            <div className="lt-xp">XP<XpCounter value={LANDING_FLOORS[floor]?.xp ?? 0} instant={reduce} /></div>
          </nav>

          <div role="status" aria-live="polite">
            <AnimatePresence>
              {ding && (
                <motion.div key={ding.id} className="lt-ding" initial={{ y: 80, x: "-50%", opacity: 0 }} animate={{ y: 0, x: "-50%", opacity: 1 }} exit={{ y: 80, x: "-50%", opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 24 }}>
                  {ding.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <main className="lt-main">
            <section id="lobby" className={`lt-lobby${open ? "" : " lt-closed"}`}>
              <div className="lt-hall" aria-hidden="true">
                <div className="lt-hall-glow" />
                <div className="lt-hall-wall lt-left" />
                <div className="lt-hall-wall lt-right" />
                <div className="lt-hall-floor" />
              </div>
              <div className="lt-lobby-inner" inert={!open}>
                <div className={`lt-screen${paused ? " lt-paused" : ""}`}>
                  <span className="lt-film-label">Campaign film — sample preview</span>
                  <button type="button" className="lt-play" onClick={() => setUserPaused(!paused)}>
                    {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                    {paused ? "Play" : "Pause"}
                  </button>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={scene} className="lt-scene" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.45 }}>
                      <div className="lt-big">{film?.big}</div>
                      <div className="lt-mid">{film?.mid}</div>
                      <small>{film?.small}</small>
                    </motion.div>
                  </AnimatePresence>
                  <div className="lt-film-dots" aria-hidden="true">{FILM.map((_, i) => <i key={i} className={i === scene ? "lt-on" : ""} />)}</div>
                  <div className="lt-ticker" aria-hidden="true"><span>SAMPLE DATA ONLY &nbsp;•&nbsp; PRACTICE MONEY &nbsp;•&nbsp; END-OF-DAY, DATED &nbsp;•&nbsp; NOT FINANCIAL ADVICE &nbsp;•&nbsp; YEARS 9–12 &nbsp;•&nbsp;</span></div>
                </div>
                <span className="lt-tag">Landing sample — not published</span>
                <h1>Welcome to the<br /><em className="lt-gold-text">Equity Tower</em></h1>
                <p className="lt-sub">An innovative financial-literacy simulation for Years 9–12. Students ride from Junior Cadet to Portfolio Manager — with practice money, dated end-of-day data, and evidence at every floor. Not financial advice.</p>
                <div className="lt-cta-row">
                  <button type="button" className="lt-btn lt-btn-gold" onClick={() => rideTo("ground")}>Ride the Equity Tower <ArrowUp size={18} aria-hidden="true" /></button>
                  <button type="button" className="lt-btn lt-btn-ghost" onClick={() => rideTo("pilot")}>Book a school pilot</button>
                </div>
                <p className="lt-hint">Scroll down to rise — bottom to top, floor by floor.</p>
              </div>
              <div className="lt-doors" aria-hidden="true">
                <motion.div className="lt-door lt-left" initial={false} animate={{ x: open ? "-102%" : "0%" }} transition={doorMove}><Half /></motion.div>
                <motion.div className="lt-door lt-right" initial={false} animate={{ x: open ? "102%" : "0%" }} transition={doorMove}><Half /></motion.div>
              </div>
              <AnimatePresence>
                {!open && (
                  <motion.div key="open" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                    <button type="button" className="lt-open" onClick={openDoors} aria-label="Press to open the doors of the Equitylabz Equity Tower">Press to open the doors</button>
                    <div className="lt-door-note">The Equitylabz logo splits as the doors part</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
            <LandingFloors />
            <LandingAfter />
          </main>
          <LandingFooter />
        </div>
      </StampContext.Provider>
    </MotionConfig>
  );
}


function LandingFooter() {
  return (
    <footer className="lt-footer">
      <b>Equitylabz — Equity Tower landing sample.</b> Sample data is labelled sample; figures are illustrative only. Practice money, dated end-of-day data, general education only — not financial advice. No endorsement, qualification or pathway outcome is promised by this sample.
      <nav aria-label="Privacy and terms">
        {LEGAL_PAGES.map((p) => <Link key={p.to} to={p.to}>{p.label}</Link>)}
        <Link to="/auth">School sign-in</Link>
      </nav>
    </footer>
  );
}
