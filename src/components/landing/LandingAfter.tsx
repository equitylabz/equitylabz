import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpenCheck, Layers, LayoutDashboard, ShieldCheck } from "lucide-react";
import { MODULES } from "@/lib/modules";

const MODULE_TITLES = [...MODULES].sort((a, b) => a.position - b.position).map((m) => m.title);

export function LandingAfter() {
  return (
    <section id="after" className="lt-section lt-after" aria-labelledby="after-title">
      <motion.div className="lt-wrap" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: 0.6, ease: "easeOut" }}>
        <p className="lt-kicker" style={{ color: "var(--lt-violetdeep)" }}>After the ride</p>
        <h2 id="after-title">Built for the classroom, accountable to teachers</h2>
        <p className="lt-lede">The summary comes last — the experience first. Equitylabz is designed to fit school financial-literacy and economics teaching, with the teacher in control at every floor.</p>
        <div className="lt-grid">
          <div className="lt-card">
            <span className="lt-card-icon"><LayoutDashboard size={22} aria-hidden="true" /></span>
            <h3>Teacherboard</h3>
            <p>Class progress, evidence gates and a teacher override — promotion is XP plus evidence, never performance alone.</p>
          </div>
          <div className="lt-card">
            <span className="lt-card-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
            <h3>Safety &amp; privacy</h3>
            <p>Practice money only, dated end-of-day data, class rankings by handle, and no real trading, ever. What is in place today — and what is not yet — is on the <Link to="/trust">Trust &amp; safety page</Link>, beside the <Link to="/privacy">privacy policy</Link>.</p>
          </div>
          <div className="lt-card">
            <span className="lt-card-icon"><BookOpenCheck size={22} aria-hidden="true" /></span>
            <h3>Curriculum: designed to fit</h3>
            <p>Built around financial-literacy outcomes: markets, sectors, ETFs, sentiment, momentum and risk. Curriculum code mapping is a draft, pending educator review.</p>
          </div>
          <div className="lt-card">
            <span className="lt-card-icon"><Layers size={22} aria-hidden="true" /></span>
            <h3>10 learning modules</h3>
            <p>Structured lessons woven through the Tower, so concepts arrive exactly when the floor demands them.</p>
          </div>
        </div>
        <h3 className="lt-subhead">The ten modules</h3>
        <ol className="lt-modules">{MODULE_TITLES.map((t) => <li key={t}>{t}</li>)}</ol>
        <h3 className="lt-subhead">Questions schools ask</h3>
        <details><summary>Is this real trading?</summary><p>No. Students use practice money and dated end-of-day data for education. Nothing here is financial advice, and no real orders are placed.</p></details>
        <details><summary>Who is it for?</summary><p>Years 9–12 students, led by their teacher, with class rankings the school controls.</p></details>
        <details><summary>How does a school start?</summary><p>With a pilot class and the Teacherboard. This page is a design sample — pilot details are confirmed directly with the Equitylabz team.</p></details>
        <div id="pilot" className="lt-pilot">
          <span className="lt-tag">School pilot</span>
          <h3 style={{ marginTop: "0.8rem" }}>Bring the Equity Tower to one class first</h3>
          <p>A pilot starts with a single class and its teacher on the Teacherboard. Bookings are not open on this sample page — pilot details are confirmed directly with the Equitylabz team.</p>
          <div className="lt-cta-row">
            <Link to="/trust" className="lt-btn lt-btn-gold">Read Trust &amp; safety</Link>
            <Link to="/auth" className="lt-btn lt-btn-ghost">School sign-in</Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
