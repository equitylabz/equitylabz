import type { ReactNode } from "react";
import { PORTFOLIO_ICONS, type PortfolioIconName } from "@/lib/portfolio-icons";
import { cn } from "@/lib/utils";

export function PortfolioIcon({
  name,
  className,
  priority = false,
}: {
  name: PortfolioIconName;
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={PORTFOLIO_ICONS[name]}
      alt=""
      width={256}
      height={256}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={cn("shrink-0 object-contain", className)}
    />
  );
}

export function PortfolioSectionHeader({
  icon,
  id,
  eyebrow,
  title,
  description,
  aside,
  priority = false,
}: {
  icon: PortfolioIconName;
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  aside?: ReactNode;
  priority?: boolean;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-5 lg:flex">
      <span className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[1.6rem] border bg-linear-to-br from-tone-emerald-soft via-card to-tone-violet-soft shadow-card sm:size-24" aria-hidden>
        <span className="absolute inset-2 rounded-[1.2rem] border border-card/70" />
        <PortfolioIcon name={icon} priority={priority} className="relative size-[5.4rem] sm:size-[6.2rem]" />
      </span>
      <div className="min-w-0 flex-1">
        {eyebrow ? <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-tone-violet">{eyebrow}</p> : null}
        <h2 id={id} className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {aside ? <div className="col-span-2 flex flex-wrap items-center gap-2 lg:col-span-1 lg:shrink-0 lg:justify-end">{aside}</div> : null}
    </div>
  );
}
