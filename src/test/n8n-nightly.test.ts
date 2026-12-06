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

  it("requests all 96 trading instruments", () => {
    expect(WATCHLIST_ITEMS).toHaveLength(96);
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
