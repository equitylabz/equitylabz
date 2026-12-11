import { describe, expect, it } from "vitest";
import workflow from "../../docs/n8n/nightly-close.json";
import { WATCHLIST_ITEMS } from "../lib/watchlist-data";
import { viewUniverse } from "../lib/radar-view-data";

describe("Nightly Close requested coverage", () => {
  const node = workflow.nodes.find((entry) => entry.name === "Symbols to fetch");
  const script = node?.parameters.jsCode;
  if (!script) throw new Error("Missing symbol builder");
  const rows = new Function(script)() as { json: { symbol: string } }[];
  const requested = new Set(rows.map((row) => row.json.symbol));

  it("requests all 128 trading instruments", () => {
    expect(WATCHLIST_ITEMS).toHaveLength(128);
    for (const item of WATCHLIST_ITEMS) expect(requested.has(`${item.code}.AX`)).toBe(true);
  });
  it("requests the separate Radar teaching catalog without duplicates", () => {
    for (const item of viewUniverse(0)) expect(requested.has(`${item.code}.AX`)).toBe(true);
    expect(requested.size).toBe(rows.length);
  });
  it("requests the ASX 200 index and preserves one existing nightly schedule", () => {
    expect(requested.has("^AXJO")).toBe(true);
    const schedules = workflow.nodes.filter((entry) => entry.type === "n8n-nodes-base.scheduleTrigger");
    expect(schedules).toHaveLength(1);
    expect(schedules[0]?.parameters.rule?.interval[0]?.expression).toBe("0 30 17 * * 1-5");
    expect(workflow.settings.timezone).toBe("Australia/Brisbane");
  });
});

describe('Yahoo daily price and volume retention', () => {
  it('retains 84 date-keyed closing prices with their matching raw volumes', () => {
    const script = workflow.nodes.find(n => n.name === 'Build payloads')?.parameters.jsCode ?? '';
    const expression = script.match(/daily: (st\.bars\.slice\(-84\)\.map\(b => \(\{[^\n]+\}\)\)),/)?.[1];
    if (!expression) throw new Error('Missing daily bar builder');
    const bars = Array.from({length:100},(_,i)=>({date:`date-${i}`,close:10+i/1000,volume:100+i}));
    const daily = new Function('st',`return ${expression}`)({bars}) as {date:string;price:number;volume:number}[];
    expect(daily).toHaveLength(84);
    expect(daily[0]).toEqual({date:'date-16',price:10.016,volume:116});
    expect(daily.at(-1)).toEqual({date:'date-99',price:10.099,volume:199});
  });
});
