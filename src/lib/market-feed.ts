import { INSTRUMENTS, quadrant, quote, sessionLabel } from "./demo-market";
import { marketPoint } from "./demo-radar";
import type { FeedSource, PortfolioQuote } from "./portfolio";

/** Sample close used whenever the live feed is not connected or fails. */
const BASE_LEVEL = 8763.8;
export const SAMPLE_MACRO = { brent: 96.12, gold: 3593, audusd: 0.6637 };

export type Mover = { code: string; name: string; price: number; change: number };
export type IndexFeed = {
  closeDate?: string;
  level: number;
  points: number;
  change: number;
  streak: number;
  series: number[];
  story: string;
};
export type SectorLine = { name: string; change: number };
export type SectorFeed = { closeDate?: string; leading: SectorLine[]; cooling: SectorLine[]; rising: number; total: number };
export type PulseFeed = {
  closeDate?: string;
  vibe: number;
  intro: string;
  close: string;
  rotation: string;
  drivers: string[];
  wider: string;
  bigStory: string;
  questions: string[];
  watch: string;
};

const marketChange = (day: number) => marketPoint(day).change;
export function indexLevel(day: number): number {
  let level = BASE_LEVEL;
  for (let d = 1; d <= day; d++) level *= 1 + marketChange(d) / 100;
  for (let d = 0; d > day; d--) level /= 1 + marketChange(d) / 100;
  return Number(level.toFixed(1));
}
export const signed = (n: number, digits = 1) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(digits)}`;
export const arrow = (n: number) => (n >= 0 ? "▲" : "▼");

export function sampleIndex(day: number): IndexFeed {
  const level = indexLevel(day);
  const prev = indexLevel(day - 1);
  const change = Number((((level - prev) / prev) * 100).toFixed(2));
  let streak = 0;
  const up = change >= 0;
  for (let d = day; streak < 20 && marketChange(d) >= 0 === up; d--) streak++;
  const sectors = sampleSectors(day);
  const lead = sectors.leading[0];
  const cool = sectors.cooling[0];
  const biggest = companyMovers(day).find((m) => m.change < 0);
  return {
    level,
    points: Number((level - prev).toFixed(1)),
    change,
    streak,
    series: Array.from({ length: 6 }, (_, i) => indexLevel(day - 5 + i)),
    story: `${lead?.name ?? "Materials"} led the sample market${
      cool ? `, while ${cool.name} cooled ${signed(cool.change)}%` : ""
    }${biggest ? ` — ${biggest.code} was the biggest faller at ${signed(biggest.change)}%` : ""}. Open the Pulse below to walk through why.`,
  };
}
export function sampleSectors(day: number): SectorFeed {
  const groups = new Map<string, number[]>();
  for (const i of INSTRUMENTS) {
    if (i.etf) continue;
    const q = quote(i.code, day);
    if (!q) continue;
    groups.set(i.sector, [...(groups.get(i.sector) ?? []), q.change]);
  }
  const lines = [...groups]
    .map(([name, xs]) => ({ name, change: Number((xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1)) }))
    .sort((a, b) => b.change - a.change);
  return {
    leading: lines.slice(0, 3),
    cooling: lines.slice(-3).reverse(),
    rising: lines.filter((l) => l.change > 0).length,
    total: lines.length,
  };
}
export function companyMovers(day: number): Mover[] {
  return INSTRUMENTS.filter((i) => !i.etf)
    .flatMap((i) => {
      const q = quote(i.code, day);
      return q ? [{ code: q.code, name: q.name, price: q.price, change: q.change }] : [];
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
}
export function moverQuotes(codes: string[], day: number): Mover[] {
  return codes
    .flatMap((c) => {
      const q = quote(c, day);
      return q ? [{ code: q.code, name: q.name, price: q.price, change: q.change }] : [];
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
}
export function feedMoverQuotes(codes: string[], day: number, quotes: Record<string, PortfolioQuote>, source: FeedSource) {
  return moverQuotes(codes, day).map(sample => {
    const current = quotes[sample.code];
    return { ...sample, ...(current ?? {}), source: current ? source : "sample" as const };
  }).sort((a,b) => Math.abs(b.change) - Math.abs(a.change));
}
/** Vibe 1–10 describes breadth and direction only; it never predicts. */
export function vibeScore(change: number, rising: number, total: number) {
  const breadth = total ? rising / total : 0.5;
  return Math.min(10, Math.max(1, Math.round(5 + change * 2 + (breadth - 0.5) * 4)));
}
export function samplePulse(day: number): PulseFeed {
  const idx = sampleIndex(day);
  const sec = sampleSectors(day);
  const movers = companyMovers(day).slice(0, 3);
  const top = movers[0];
  const vibe = vibeScore(idx.change, sec.rising, sec.total);
  const line = (xs: SectorLine[]) => xs.map((s) => `${s.name} ${signed(s.change)}%`).join(" · ");
  const trend = idx.change >= 0 ? "gain" : "fall";
  return {
    vibe,
    intro: `${idx.streak > 1 ? `${idx.streak} sessions of ${trend}s in a row` : `A ${trend} for the sample index`}, ${sec.rising} of ${sec.total} sectors rising, and one big stock story. Here is the last close, the way a morning brief tells it.`,
    close: `Sample ASX 200 ${idx.level.toLocaleString("en-AU")}, ${arrow(idx.points)} ${signed(idx.points)} (${signed(idx.change, 2)}%). A Vibe of ${vibe}/10 describes how broad and how strong the move was — it says nothing about tomorrow.`,
    rotation: `Leading: ${line(sec.leading)}. Cooling: ${line(sec.cooling)}. ${sec.rising} of ${sec.total} sectors rose — ${sec.rising >= sec.total / 2 ? "the move was broad." : "the work was concentrated."}`,
    drivers: movers.map((m) => {
      const q = quote(m.code, day);
      return `${m.code} ${arrow(m.change)} ${signed(m.change, 2)}% — ${q ? quadrant(q.change, q.volume) : ""} on the Radar (sample data).`;
    }),
    wider: `Brent crude US$${SAMPLE_MACRO.brent.toFixed(2)} · gold US$${SAMPLE_MACRO.gold.toLocaleString("en-AU")}/oz · AUD/USD ${SAMPLE_MACRO.audusd}. Commodity prices help explain why miners and energy companies move together.`,
    bigStory: top ? `${top.code} moved ${signed(top.change, 2)}% — the single biggest mover in the sample market.` : "",
    questions: [
      `The index ${trend === "gain" ? "rose" : "fell"}, and ${sec.rising} of ${sec.total} sectors went up — what does that tell us?`,
      top ? `Was ${top.code}'s move a market story or a one-company story — and how can you tell?` : "Was the day's biggest move a market story or a one-company story?",
      `${sec.leading[0]?.name ?? "The leading sector"} did well. If your portfolio held none of it, is that a mistake, or a decision? Why?`,
    ],
    watch: `whether ${sec.cooling[0]?.name ?? "the weakest sector"} steadies, and whether ${top?.code ?? "the biggest mover"} holds its move or gives it back. Check price against volume on ASX Radar before you touch your portfolio.`,
  };
}
export const closeLabel = (day: number) => {
  const label = sessionLabel(day);
  return { label, weekday: label.split(" ")[0]?.replace(",", "") ?? "" };
};

/* Minimal shape guards for live payloads; anything unexpected falls back to the sample. */
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export function isIndexFeed(v: unknown): v is IndexFeed {
  const o = v as IndexFeed;
  return !!o && isNum(o.level) && isNum(o.points) && isNum(o.change) && isNum(o.streak) && Array.isArray(o.series) && o.series.length >= 2 && o.series.every(isNum) && typeof o.story === "string";
}
export function isSectorFeed(v: unknown): v is SectorFeed {
  const o = v as SectorFeed;
  const line = (v: unknown) => !!v && typeof v === "object" && typeof (v as SectorLine).name === "string" && isNum((v as SectorLine).change);
  return !!o && Array.isArray(o.leading) && Array.isArray(o.cooling) && o.leading.every(line) && o.cooling.every(line) && isNum(o.rising) && isNum(o.total) && o.rising >= 0 && o.rising <= o.total;
}
export function isPulseFeed(v: unknown): v is PulseFeed {
  const o = v as PulseFeed;
  return !!o && isNum(o.vibe) && o.vibe >= 1 && o.vibe <= 10 && Array.isArray(o.questions) && o.questions.length === 3 && o.questions.every(q => typeof q === "string") &&
    [o.intro, o.close, o.rotation, o.wider, o.bigStory, o.watch].every(v => typeof v === "string") && Array.isArray(o.drivers) && o.drivers.every(v => typeof v === "string");
}
