import { describe, expect, it } from "vitest";
import { parseWorkspace } from "@/lib/classroom-workspace";
import { initialDemo } from "@/lib/demo-engine";
import { initialEducation } from "@/lib/education-ecosystem";
import { chooseOnLoad, deviceCopy } from "@/lib/workspace-sync";

describe("account workspace sync", () => {
  it("restores a device's portfolio, orders, watchlist and lesson progress from the saved copy", () => {
    const state = {
      ...initialDemo(),
      cash: 4200,
      holdings: { VAS: 10 },
      watchlist: ["CSL"],
      scores: { "8": 3 },
      orders: [{ id: "o1", code: "VAS", quantity: 10, side: "buy" as const, thesis: "Core.", quadrant: "Expansion", placedDay: 0, status: "filled" as const, fillPrice: 100 }],
    };
    const restored = parseWorkspace(JSON.parse(JSON.stringify({ ...state, education: initialEducation, savedAt: "2026-12-07T00:00:00Z" })));
    expect(restored?.state).toMatchObject({ cash: 4200, holdings: { VAS: 10 }, watchlist: ["CSL"], scores: { "8": 3 } });
    expect(restored?.state.orders[0]?.fillPrice).toBe(100);
  });
  it("rejects a corrupt saved copy instead of wiping the current one", () => {
    expect(parseWorkspace({ cash: -5 })).toBeNull();
  });
});

describe("two-way device sync", () => {
  it("opens with the account copy when another device saved since this one last matched it", () => {
    expect(chooseOnLoad({ base: "v1", dirty: false }, "v2")).toBe("account");
    expect(chooseOnLoad({ base: "v1", dirty: true }, "v2")).toBe("account");
  });
  it("sends this device's unsent changes when the account has not moved", () => {
    expect(chooseOnLoad({ base: "v2", dirty: true }, "v2")).toBe("upload");
    expect(chooseOnLoad({ base: "v2", dirty: false }, "v2")).toBe("keep");
  });
  it("takes the account copy on a new device or one saved before versions were tracked", () => {
    expect(chooseOnLoad(null, "v2")).toBe("account");
    expect(chooseOnLoad(deviceCopy({ savedAt: "2026-12-07T00:00:00Z" }), "v2")).toBe("account");
  });
  it("creates the account copy when none exists yet", () => {
    expect(chooseOnLoad(null, null)).toBe("upload");
  });
});
