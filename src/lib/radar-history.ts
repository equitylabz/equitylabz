/** Rolling, date-keyed Yahoo observations. No student-owned values or generated history. */
export type DailyMarketBar = { date: string; price: number; volume: number };
export const RADAR_HISTORY_LIMIT = 84;
export function isDailyMarketBar(value: unknown): value is DailyMarketBar {
  if (!value || typeof value !== 'object') return false;
  const bar = value as Partial<DailyMarketBar>;
  if (typeof bar.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(bar.date)) return false;
  const date = new Date(`${bar.date}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === bar.date &&
    typeof bar.price === 'number' && Number.isFinite(bar.price) && bar.price > 0 &&
    typeof bar.volume === 'number' && Number.isFinite(bar.volume) && bar.volume >= 0;
}
export function isDailyMarketBars(value: unknown): value is DailyMarketBar[] {
  return Array.isArray(value) && value.length <= RADAR_HISTORY_LIMIT && value.every(isDailyMarketBar);
}
export function mergeDailyBars(previous: unknown, incoming: DailyMarketBar[], closeDate: string): DailyMarketBar[] {
  const byDate = new Map<string, DailyMarketBar>();
  for (const bar of [...(isDailyMarketBars(previous) ? previous : []), ...incoming]) {
    if (isDailyMarketBar(bar) && bar.date <= closeDate) byDate.set(bar.date, {date:bar.date,price:bar.price,volume:bar.volume});
  }
  return [...byDate.values()].sort((a,b) => a.date.localeCompare(b.date)).slice(-RADAR_HISTORY_LIMIT);
}
