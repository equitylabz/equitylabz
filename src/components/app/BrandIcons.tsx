import type { ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

export type BentoKind =
  | "home"
  | "dashboard"
  | "learn"
  | "watchlist"
  | "portfolio"
  | "radar"
  | "competition"
  | "settings"
  | "equity"
  | "core"
  | "balance"
  | "thesis"
  | "teacher"
  | "parent";

const BENTO_TONE: Record<BentoKind, string> = {
  home: "bg-tone-violet-soft",
  dashboard: "bg-tone-emerald-soft",
  learn: "bg-tone-violet-soft",
  watchlist: "bg-tone-sky-soft",
  portfolio: "bg-tone-emerald-soft",
  radar: "bg-tone-sky-soft",
  competition: "bg-tone-amber-soft",
  settings: "bg-tone-slate-soft",
  equity: "bg-tone-emerald-soft",
  core: "bg-tone-sky-soft",
  balance: "bg-tone-teal-soft",
  thesis: "bg-tone-violet-soft",
  teacher: "bg-tone-amber-soft",
  parent: "bg-tone-violet-soft",
};

function BentoDrawing({ kind }: { kind: BentoKind }): ReactNode {
  const ink = "var(--icon-ink)";
  const common = { stroke: ink, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "home") {
    return <><path d="M4 15 16 5l12 10" fill="none" {...common} /><path d="M7 14v12h18V14L16 6.5 7 14Z" fill="var(--tone-emerald)" {...common} /><rect x="13.5" y="18" width="5" height="8" rx="1" fill="var(--tone-violet)" {...common} /></>;
  }
  if (kind === "portfolio" || kind === "equity" || kind === "dashboard") {
    return <><path d="M5 26V6" {...common} /><path d="M5 26h22" {...common} /><rect x="8" y="17" width="4" height="6" rx="1" fill="var(--tone-emerald)" {...common} /><rect x="14" y="12" width="4" height="11" rx="1" fill="var(--tone-sky)" {...common} /><rect x="20" y="7" width="4" height="16" rx="1" fill="var(--gold)" {...common} /><path d="m8 13 6-5 5 2 6-6" fill="none" {...common} /></>;
  }
  if (kind === "learn" || kind === "teacher") {
    return <><path d="M5 8.5 16 4l11 4.5L16 13 5 8.5Z" fill="var(--tone-violet)" {...common} /><path d="M9 11v7c3.7 3.3 10.3 3.3 14 0v-7" fill="var(--tone-sky-soft)" {...common} /><path d="M27 9v9" fill="none" {...common} /><circle cx="27" cy="20" r="1.7" fill="var(--gold)" {...common} /></>;
  }
  if (kind === "radar" || kind === "watchlist") {
    return <><circle cx="16" cy="16" r="12" fill="var(--tone-sky-soft)" {...common} /><circle cx="16" cy="16" r="7" fill="none" {...common} /><path d="M16 4v24M4 16h24" fill="none" {...common} /><path d="m16 16 7-7" fill="none" {...common} /><circle cx="16" cy="16" r="2.8" fill="var(--tone-emerald)" {...common} /><circle cx="22" cy="9" r="2" fill="var(--gold)" {...common} /></>;
  }
  if (kind === "competition") {
    return <><path d="M10 5h12v6c0 5-2.5 8-6 8s-6-3-6-8V5Z" fill="var(--gold)" {...common} /><path d="M10 8H5v2c0 4 2 6 6 6M22 8h5v2c0 4-2 6-6 6" fill="none" {...common} /><path d="M16 19v5M11 27h10M13 24h6" fill="none" {...common} /><path d="m16 8 1 2 2 .3-1.5 1.5.4 2.2-1.9-1-1.9 1 .4-2.2L13 10.3l2-.3 1-2Z" fill="var(--tone-amber-soft)" stroke="none" /></>;
  }
  if (kind === "core") {
    return <><path d="M16 4a12 12 0 1 0 12 12H16V4Z" fill="var(--tone-sky)" {...common} /><path d="M19 4a12 12 0 0 1 9 9h-9V4Z" fill="var(--gold)" {...common} /><circle cx="13" cy="17" r="3" fill="var(--tone-sky-soft)" stroke="none" /></>;
  }
  if (kind === "balance") {
    return <><path d="M16 5v22M9 27h14M7 9h18" fill="none" {...common} /><path d="m7 9-4 9h8L7 9ZM25 9l-4 9h8l-4-9Z" fill="var(--tone-teal)" {...common} /><path d="M3 18c1 3 7 3 8 0M21 18c1 3 7 3 8 0" fill="none" {...common} /><circle cx="16" cy="7" r="2" fill="var(--gold)" {...common} /></>;
  }
  if (kind === "thesis" || kind === "parent") {
    return <><rect x="7" y="4" width="19" height="24" rx="3" fill="var(--tone-violet)" {...common} /><path d="M11 4h12v6H11z" fill="var(--tone-sky)" {...common} /><path d="m11 17 4 4 8-9" fill="none" {...common} /><path d="M11 24h10" fill="none" {...common} /></>;
  }
  return <><circle cx="15" cy="15" r="8" fill="var(--tone-slate-soft)" {...common} /><path d="M15 10v10M10 15h10" fill="none" {...common} /><path d="m22 22 5 5" fill="none" {...common} /></>;
}

/** Chunky filled-outline symbol in a consistent 44px bento badge. */
export function BentoIcon({ kind, className }: { kind: BentoKind; className?: string }) {
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl border border-card/70 shadow-sm", BENTO_TONE[kind], className)} aria-hidden>
      <svg viewBox="0 0 32 32" className="size-8" fill="none"><BentoDrawing kind={kind} /></svg>
    </span>
  );
}

/** Four-quadrant crosshair retained for programmatic consumers. */
export function RadarQuadrantIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" className={className} aria-hidden {...props}>
      <circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h18" />
      <circle cx="8" cy="8" r="1.4" fill="var(--gold)" stroke="none" /><circle cx="16" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Circular progression medallion; rings and wreath grow with the tier. */
export function TierMedallion({ tier, size = 48, label }: { tier: number; size?: number; label?: string }) {
  const ring = ["var(--tone-slate)", "var(--tone-teal)", "var(--tone-emerald)", "var(--gold)"][tier] ?? "var(--tone-slate)";
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={label ?? `Tier ${tier + 1} medallion`} className="shrink-0">
      <circle cx="24" cy="24" r="22" fill="var(--card)" stroke={ring} strokeWidth={tier === 3 ? 3 : 1.5} />
      {tier >= 2 ? <g fill="none" stroke={tier === 3 ? "var(--gold)" : "var(--tone-violet)"} strokeWidth="1.5" strokeLinecap="round"><path d="M10 32c-3-5-3-11 1-16M38 32c3-5 3-11-1-16" /><path d="M9 26l3-1M9 20l3 1M39 26l-3-1M39 20l-3 1" /></g> : null}
      <circle cx="24" cy="24" r="12" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.7" />
      {tier >= 1 ? <circle cx="24" cy="24" r="7" fill="none" stroke="var(--tone-sky)" strokeWidth="1.25" /> : null}
      {tier >= 2 ? <g opacity="0.9"><path d="M24 16a8 8 0 0 0-8 8h8z" fill="var(--radar-drift)" /><path d="M24 16a8 8 0 0 1 8 8h-8z" fill="var(--radar-expansion)" /><path d="M16 24a8 8 0 0 0 8 8v-8z" fill="var(--radar-consolidation)" /><path d="M32 24a8 8 0 0 1-8 8v-8z" fill="var(--radar-pressure)" /></g> : tier === 1 ? <path d="M24 18v12M18 24h12" stroke="var(--tone-teal)" strokeWidth="1.5" strokeLinecap="round" /> : null}
      <circle cx="24" cy="24" r="2" fill={tier >= 2 ? "var(--card)" : "var(--tone-emerald)"} />
    </svg>
  );
}

const QUADRANT_PILL = [
  { label: "High-Conviction Expansion", arrow: "↗", cls: "radar-expansion" },
  { label: "Steady Uptrend", arrow: "↖", cls: "radar-drift" },
  { label: "Orderly Consolidation", arrow: "↙", cls: "radar-consolidation" },
  { label: "Heavy Selling Pressure", arrow: "↘", cls: "radar-pressure" },
] as const;

export function QuadrantPill({ index, className }: { index: number; className?: string }) {
  const q = QUADRANT_PILL[index] ?? QUADRANT_PILL[3];
  return <span className={cn(q.cls, "momentum-card quadrant-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", className)}><span aria-hidden>{q.arrow}</span>{q.label}</span>;
}
