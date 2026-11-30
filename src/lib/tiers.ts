export type Tier = { name: string; minXp: number };

/** XP thresholds for each tier, lowest first. */
export const TIERS: Tier[] = [
  { name: "Foundation", minXp: 0 },
  { name: "Analyst", minXp: 250 },
  { name: "Portfolio Strategist", minXp: 600 },
  { name: "Scholar", minXp: 1000 },
];

export function tierFor(xp: number) {
  const safe = Math.max(0, xp);
  let index = 0;
  TIERS.forEach((t, i) => {
    if (safe >= t.minXp) index = i;
  });
  const current = TIERS[index]!;
  const next = TIERS[index + 1];
  const progress = next ? (safe - current.minXp) / (next.minXp - current.minXp) : 1;
  return { current, next, progress: Math.min(1, Math.max(0, progress)) };
}
