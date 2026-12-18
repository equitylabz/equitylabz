import type { ReactNode } from "react";
import radar from "@/assets/radar-icons/radar.webp.asset.json";
import rotation from "@/assets/radar-icons/rotation.webp.asset.json";
import expansion from "@/assets/radar-icons/expansion.webp.asset.json";
import drift from "@/assets/radar-icons/drift.webp.asset.json";
import consolidation from "@/assets/radar-icons/consolidation.webp.asset.json";
import pressure from "@/assets/radar-icons/pressure.webp.asset.json";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { PORTFOLIO_ICONS } from "@/lib/portfolio-icons";

const icons: Record<string, string> = {
  radar: radar.url, rotation: rotation.url,
  expansion: expansion.url, drift: drift.url,
  consolidation: consolidation.url, pressure: pressure.url,
  observations: PORTFOLIO_ICONS.activity, replay: PORTFOLIO_ICONS.performance,
  thesis: PORTFOLIO_ICONS.order, portfolio: PORTFOLIO_ICONS.holdings,
  search: WATCHLIST_ICONS["discover"]!, sectors: WATCHLIST_ICONS["Materials"]!,
  etfs: WATCHLIST_ICONS["Global Equities"]!, ...WATCHLIST_ICONS,
};

export function RadarIllustration({ name, className = "size-20", priority = false }: { name: string; className?: string; priority?: boolean }) {
  return <img src={icons[name] ?? icons["radar"]} alt="" width={400} height={400}
    loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
    className={`shrink-0 rounded-2xl object-contain ${className}`} />;
}

export function RadarSectionHeader({ icon, title, description, id, aside }: { icon: string; title: string; description: string; id?: string; aside?: ReactNode }) {
  return <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-5 lg:flex">
    <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-3xl border bg-card shadow-card sm:size-24">
      <RadarIllustration name={icon} className="size-20 sm:size-24" />
    </span>
    <div className="min-w-0 flex-1"><h2 id={id} className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p></div>
    {aside ? <div className="col-span-2 lg:shrink-0">{aside}</div> : null}
  </header>;
}