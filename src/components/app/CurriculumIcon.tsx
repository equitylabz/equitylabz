import {
  ChartPie,
  Scale,
  Radar,
  Search,
  BrainCircuit,
  Shield,
  LockKeyhole,
  Sprout,
  Globe,
  Lightbulb,
  GraduationCap,
  Star,
  CircleDollarSign,
  TrendingUp,
} from "lucide-react";
const icons = [
  ChartPie,
  ChartPie,
  Scale,
  Radar,
  Search,
  BrainCircuit,
  Shield,
  Sprout,
  Globe,
  GraduationCap,
];
export function CurriculumIcon({ position }: { position: number }) {
  const Icon = icons[position - 1] ?? GraduationCap;
  return (
    <span
      className="relative grid size-12 shrink-0 place-items-center rounded-2xl border border-tone-violet/25 bg-tone-violet-soft text-tone-violet shadow-sm"
      aria-hidden
    >
      {position === 1 ? (
        <svg
          viewBox="0 0 36 32"
          className="size-8"
          fill="none"
          stroke="var(--icon-ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M4 7 2 3c4 0 5 3 6 4m5 0 3-4c0 5-1 7-3 8M5 8l8-1 2 8-3 5H7l-3-5 1-7Z"
            fill="var(--tone-emerald)"
          />
          <path d="M8 13h3m-3 4h3" />
          <path
            d="M22 10c-3-4-6 0-3 3m10-3c3-4 6 0 3 3M21 11c5-2 11 0 11 7 0 5-3 7-6 7s-6-3-6-7l1-7Z"
            fill="var(--home-coral)"
          />
          <path d="m24 19 2 2 2-2m-2 2v2" />
        </svg>
      ) : (
        <Icon className="size-7 fill-tone-violet/15" strokeWidth={1.8} />
      )}
      {position === 5 ? (
        <TrendingUp className="absolute left-3 top-3 size-3 text-tone-emerald" />
      ) : position === 7 ? (
        <LockKeyhole className="absolute size-3 text-tone-violet" />
      ) : position === 8 ? (
        <CircleDollarSign className="absolute bottom-2 left-1 size-3 fill-tone-amber-soft text-tone-amber" />
      ) : position === 9 ? (
        <Lightbulb className="absolute right-1 top-1 size-3 fill-tone-amber-soft text-tone-amber" />
      ) : position === 10 ? (
        <Star className="absolute right-1 top-1 size-3 fill-tone-amber text-tone-amber" />
      ) : null}
      <span className="absolute -bottom-1 -right-1 rounded-md bg-card px-1 font-mono text-[10px] text-foreground">
        {String(position).padStart(2, "0")}
      </span>
    </span>
  );
}
