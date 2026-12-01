import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Four-quadrant crosshair used for the ASX Radar menu item. */
export function RadarQuadrantIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" className={className} aria-hidden {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18" />
      <circle cx="8" cy="8" r="1.4" fill="var(--gold)" stroke="none" />
      <circle cx="16" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Circular progression medallion; rings and wreath grow with the tier. */
export function TierMedallion({ tier, size = 48 }: { tier: number; size?: number }) {
  const ring = ["var(--tone-slate)", "var(--tone-teal)", "var(--tone-emerald)", "var(--gold)"][tier] ?? "var(--tone-slate)";
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={`Tier ${tier + 1} medallion`} className="shrink-0">
      <circle cx="24" cy="24" r="22" fill="var(--card)" stroke={ring} strokeWidth={tier === 3 ? 3 : 1.5} />
      {tier >= 2 ? (
        <g fill="none" stroke={tier === 3 ? "var(--gold)" : "var(--tone-violet)"} strokeWidth="1.5" strokeLinecap="round">
          <path d="M10 32c-3-5-3-11 1-16M38 32c3-5 3-11-1-16" />
          <path d="M9 26l3-1M9 20l3 1M39 26l-3-1M39 20l-3 1" />
        </g>
      ) : null}
      <circle cx="24" cy="24" r="12" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.7" />
      {tier >= 1 ? <circle cx="24" cy="24" r="7" fill="none" stroke="var(--tone-sky)" strokeWidth="1.25" /> : null}
      {tier >= 2 ? (
        <g opacity="0.9">
          <path d="M24 16a8 8 0 0 0-8 8h8z" fill="var(--radar-drift)" />
          <path d="M24 16a8 8 0 0 1 8 8h-8z" fill="var(--radar-expansion)" />
          <path d="M16 24a8 8 0 0 0 8 8v-8z" fill="var(--radar-consolidation)" />
          <path d="M32 24a8 8 0 0 1-8 8v-8z" fill="var(--radar-pressure)" />
        </g>
      ) : tier === 1 ? (
        <path d="M24 18v12M18 24h12" stroke="var(--tone-teal)" strokeWidth="1.5" strokeLinecap="round" />
      ) : null}
      <circle cx="24" cy="24" r="2" fill={tier >= 2 ? "var(--card)" : "var(--tone-emerald)"} />
    </svg>
  );
}

const QUADRANT_PILL = [
  { label: "High-Conviction Expansion", arrow: "↗", cls: "radar-expansion" },
  { label: "Low-Volume Drift", arrow: "↖", cls: "radar-drift" },
  { label: "Orderly Consolidation", arrow: "↙", cls: "radar-consolidation" },
  { label: "Heavy Selling Pressure", arrow: "↘", cls: "radar-pressure" },
] as const;

/** Consistent quadrant status pill; index follows quadrantIndex order. */
export function QuadrantPill({ index, className }: { index: number; className?: string }) {
  const q = QUADRANT_PILL[index] ?? QUADRANT_PILL[3];
  return (
    <span className={cn(q.cls, "momentum-card quadrant-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", className)}>
      <span aria-hidden>{q.arrow}</span>{q.label}
    </span>
  );
}
