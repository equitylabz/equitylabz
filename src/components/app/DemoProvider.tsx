import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { initialDemo, type DemoState } from "@/lib/demo-engine";
import { educationSchema, initialEducation, type EducationState } from "@/lib/education-ecosystem";

export type DemoView = "student" | "teacher" | "parent";
type DemoContextValue = {
  workspaceId: string;
  state: DemoState;
  setState: Dispatch<SetStateAction<DemoState>>;
  education: EducationState;
  setEducation: Dispatch<SetStateAction<EducationState>>;
  view: DemoView;
  setView: Dispatch<SetStateAction<DemoView>>;
  ready: boolean;
  guest: boolean;
  tradeCode: string | null;
  setTradeCode: Dispatch<SetStateAction<string | null>>;
  activeModule: number;
  setActiveModule: Dispatch<SetStateAction<number>>;
};
const DemoContext = createContext<DemoContextValue | null>(null);
const savedSchema = z.object({
  education: educationSchema.default(initialEducation),
  pulseDays: z
    .array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
    .max(366)
    .default([]),
  day: z.number().int().min(0).max(1000),
  cash: z.number().finite().min(0),
  holdings: z.record(z.string(), z.number().int().nonnegative()),
  watchlist: z.array(z.string()),
  scores: z.record(z.string(), z.number().int().min(0).max(3)),
  reflections: z.record(z.string(), z.string()),
  orders: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      quantity: z.number().int().positive(),
      side: z.enum(["buy", "sell"]),
      thesis: z.string(),
      quadrant: z.string(),
      placedDay: z.number().int(),
      status: z.enum(["pending", "filled", "rejected", "cancelled"]),
      fillPrice: z.number().optional(),
      reason: z.string().optional(),
      review: z.string().max(1000).optional(),
      radar: z
        .object({
          day: z.number().int(),
          price: z.number().finite(),
          change: z.number().finite(),
          volume: z.number().finite(),
          sector: z.string(),
          sectorChange: z.number().finite(),
          marketChange: z.number().finite(),
          evidence: z.array(z.string()),
        })
        .optional(),
    }),
  ),
});

export function DemoProvider({
  userId,
  children,
  guest = false,
}: {
  userId: string;
  children: ReactNode;
  guest?: boolean;
}) {
  const [state, setState] = useState<DemoState>(initialDemo);
  const [education, setEducation] = useState<EducationState>(initialEducation);
  const [view, setView] = useState<DemoView>("student");
  const [ready, setReady] = useState(false);
  const [tradeCode, setTradeCode] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState(1);
  const key = `equityed-classroom-demo-v1:${userId}`;
  const [savedAt, setSavedAt] = useState(0);
  const apply = (raw: unknown) => {
    const parsed = parseWorkspace(raw);
    if (!parsed) return false;
    setEducation(parsed.education);
    setState(parsed.state);
    return true;
  };
  useEffect(() => {
    if (guest) {
      setReady(true);
      return;
    }
    let cancelled = false;
    let localAt = 0;
    let local: unknown = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        local = JSON.parse(raw);
        if (apply(local)) localAt = Date.parse(String((local as { savedAt?: unknown }).savedAt ?? "")) || 1;
      }
    } catch {
      /* A blocked or corrupt local store starts a fresh demo. */
    }
    // The newest copy wins: account copy if newer, otherwise this device's copy is uploaded.
    void (async () => {
      try {
        const { data } = await supabase
          .from("classroom_workspaces")
          .select("state, updated_at")
          .eq("user_id", userId)
          .maybeSingle();
        if (cancelled) return;
        const remoteAt = data ? Date.parse(data.updated_at) : 0;
        if (data && remoteAt > localAt && apply(data.state)) setSavedAt(remoteAt);
        else setSavedAt(localAt || Date.now());
      } catch {
        /* Offline: keep this device's copy and upload on the next change. */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, guest, userId]);
  useEffect(() => {
    if (!ready || guest) return;
    const now = new Date().toISOString();
    const payload = { ...state, education };
    try {
      localStorage.setItem(key, JSON.stringify({ ...payload, savedAt: now }));
    } catch {
      /* The current demo remains usable without local persistence. */
    }
    const timer = setTimeout(() => {
      void supabase
        .from("classroom_workspaces")
        .upsert({ user_id: userId, state: payload as never, updated_at: now })
        .then(({ error }) => {
          if (!error) setSavedAt(Date.parse(now));
        });
    }, 1200);
    return () => clearTimeout(timer);
  }, [key, ready, state, education, guest, userId]);
  // Returning to the tab picks up work saved on another device.
  useEffect(() => {
    if (!ready || guest) return;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const { data } = await supabase
        .from("classroom_workspaces")
        .select("state, updated_at")
        .eq("user_id", userId)
        .maybeSingle();
      const remoteAt = data ? Date.parse(data.updated_at) : 0;
      if (data && remoteAt > savedAt + 2000 && apply(data.state)) setSavedAt(remoteAt);
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, guest, userId, savedAt]);
  return (
    <DemoContext.Provider
      value={{
        workspaceId: userId,
        state,
        setState,
        education,
        setEducation,
        view,
        setView,
        ready,
        guest,
        tradeCode,
        setTradeCode,
        activeModule,
        setActiveModule,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("Classroom demo requires DemoProvider");
  return value;
}

export function parseWorkspace(raw: unknown): { state: DemoState; education: EducationState } | null {
  const parsed = savedSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { education, ...savedDemo } = parsed.data;
  // Explicitly construct optional properties for exactOptionalPropertyTypes.
  return {
    education,
    state: {
      ...savedDemo,
      orders: parsed.data.orders.map(({ fillPrice, reason, radar, review, ...order }) => ({
        ...order,
        ...(fillPrice === undefined ? {} : { fillPrice }),
        ...(reason === undefined ? {} : { reason }),
        ...(radar === undefined ? {} : { radar }),
        ...(review === undefined ? {} : { review }),
      })),
    },
  };
}
