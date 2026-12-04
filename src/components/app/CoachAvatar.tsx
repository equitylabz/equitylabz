import { Brain, ChartNoAxesCombined, Compass, Moon, Rocket, Star } from "lucide-react";
import { COACH_AVATARS, COACH_PERSONALITIES, type CoachIdentity } from "@/lib/equity-coach";

const ICONS = {
  ava: Compass,
  mia: Star,
  noah: Brain,
  leo: Rocket,
  ari: Moon,
  sam: ChartNoAxesCombined,
} as const;
const TONES = {
  ava: "bg-tone-emerald-soft text-tone-emerald border-tone-emerald/30",
  mia: "bg-tone-amber-soft text-tone-amber border-tone-amber/30",
  noah: "bg-tone-sky-soft text-tone-sky border-tone-sky/30",
  leo: "bg-tone-violet-soft text-tone-violet border-tone-violet/30",
  ari: "bg-home-violet-soft text-home-violet border-home-violet/30",
  sam: "bg-tone-teal-soft text-tone-teal border-tone-teal/30",
} as const;

export function CoachAvatar({
  identity,
  size = "md",
  className = "",
}: {
  identity: CoachIdentity;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const Icon = ICONS[identity.avatar] ?? Compass;
  const preset = COACH_AVATARS.find((avatar) => avatar.id === identity.avatar);
  const dimensions = size === "lg" ? "size-16" : size === "sm" ? "size-9" : "size-12";
  return (
    <span
      role="img"
      aria-label={`${preset?.label ?? "Equity"} coach avatar`}
      className={`flex ${dimensions} shrink-0 items-center justify-center rounded-full border shadow-card ${TONES[identity.avatar] ?? TONES.ava} ${className}`}
    >
      <Icon
        className={size === "lg" ? "size-8" : size === "sm" ? "size-5" : "size-6"}
        strokeWidth={1.8}
      />
    </span>
  );
}

export function CoachPresence({
  identity,
  compact = false,
}: {
  identity: CoachIdentity;
  compact?: boolean;
}) {
  const personality = COACH_PERSONALITIES.find((item) => item.value === identity.personality);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <CoachAvatar identity={identity} size={compact ? "sm" : "md"} />
      <span className="min-w-0 text-left">
        <span className="block truncate text-sm font-bold">{identity.nickname}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {personality?.label ?? "Encourager"} · Equity Coach
        </span>
      </span>
    </span>
  );
}
