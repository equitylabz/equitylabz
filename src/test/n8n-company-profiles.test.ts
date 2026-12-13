import { describe, expect, it } from "vitest";
import workflow from "../../docs/n8n/company-profiles.json";
import { WATCHLIST_ITEMS } from "../lib/watchlist-data";

const tickerRows = () => {
  const script = workflow.nodes.find((entry) => entry.name === "Ticker Universe")?.parameters.jsCode;
  if (typeof script !== "string") throw new Error("Missing company-profile ticker builder");
  return new Function(script)() as {
    json: { ticker: string; company_name: string; is_etf: boolean };
  }[];
};

describe("ASX Company Profiles requested coverage", () => {
  it("retains all eleven original profile tickers", () => {
    const requested = new Set(tickerRows().map((row) => row.json.ticker));
    const original = ["BHP", "CBA", "CSL", "WES", "RIO", "WOW", "XRO", "VAS", "A200", "NDQ", "VGS"];
    for (const ticker of original) expect(requested.has(ticker)).toBe(true);
  });

  it("processes all 128 Watchlist instruments once with matching identities", () => {
    const rows = tickerRows();
    expect(rows).toHaveLength(128);
    expect(new Set(rows.map((row) => row.json.ticker)).size).toBe(rows.length);
    const byTicker = new Map(rows.map((row) => [row.json.ticker, row.json]));
    for (const item of WATCHLIST_ITEMS) {
      const row = byTicker.get(item.code);
      expect(row, item.code).toBeDefined();
      expect(row?.is_etf, item.code).toBe(item.etf);
      expect(row?.company_name.length, item.code).toBeGreaterThan(0);
    }
  });

  it("covers every portfolio holding present when full coverage was enabled", () => {
    const requested = new Set(tickerRows().map((row) => row.json.ticker));
    const holdings = ["CBA", "FMG", "GOLD", "IVV", "IXJ", "MIN", "MQG", "NDQ", "NST", "NXT", "S32", "STO"];
    for (const ticker of holdings) expect(requested.has(ticker)).toBe(true);
  });

  it("keeps one active weekday 5:15 PM Sydney schedule", () => {
    const schedules = workflow.nodes.filter((entry) => entry.type === "n8n-nodes-base.scheduleTrigger");
    expect(workflow.active).toBe(true);
    expect(schedules).toHaveLength(1);
    expect(schedules[0]?.parameters.rule?.interval[0]?.expression).toBe("15 17 * * 1-5");
    expect(workflow.settings.timezone).toBe("Australia/Sydney");
  });
});
