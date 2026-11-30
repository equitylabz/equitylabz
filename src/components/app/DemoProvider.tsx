import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from "react";
import { z } from "zod";
import { initialDemo, type DemoState } from "@/lib/demo-engine";

export type DemoView = "student" | "teacher" | "parent";
type DemoContextValue = { state: DemoState; setState: Dispatch<SetStateAction<DemoState>>; view: DemoView; setView: Dispatch<SetStateAction<DemoView>>; ready: boolean };
const DemoContext = createContext<DemoContextValue | null>(null);
const savedSchema = z.object({
  day: z.number().int().min(0).max(1000), cash: z.number().finite().min(0),
  holdings: z.record(z.string(), z.number().int().nonnegative()), watchlist: z.array(z.string()),
  scores: z.record(z.string(), z.number().int().min(0).max(3)), reflections: z.record(z.string(), z.string()),
  orders: z.array(z.object({ id: z.string(), code: z.string(), quantity: z.number().int().positive(), side: z.enum(["buy", "sell"]), thesis: z.string(), quadrant: z.string(), placedDay: z.number().int(), status: z.enum(["pending", "filled", "rejected", "cancelled"]), fillPrice: z.number().optional(), reason: z.string().optional() })),
});

export function DemoProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialDemo);
  const [view, setView] = useState<DemoView>("student");
  const [ready, setReady] = useState(false);
  const key = `equityed-classroom-demo-v1:${userId}`;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = savedSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          // Explicitly construct optional properties for exactOptionalPropertyTypes.
          setState({ ...parsed.data, orders: parsed.data.orders.map(({ fillPrice, reason, ...order }) => ({ ...order, ...(fillPrice === undefined ? {} : { fillPrice }), ...(reason === undefined ? {} : { reason }) })) });
        }
      }
    } catch { /* A blocked or corrupt local store starts a fresh demo. */ }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* The current demo remains usable without persistence. */ }
  }, [key, ready, state]);
  return <DemoContext.Provider value={{ state, setState, view, setView, ready }}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("Classroom demo requires DemoProvider");
  return value;
}