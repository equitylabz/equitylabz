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
import { initialDemo, type DemoState } from "@/lib/demo-engine";
import { educationSchema, initialEducation, type EducationState } from "@/lib/education-ecosystem";

export type DemoView = "student" | "teacher" | "parent";
type DemoContextValue = {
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
  coachOpen: boolean;
  setCoachOpen: Dispatch<SetStateAction<boolean>>;
  coachPrompt: string;
  requestCoach: (prompt?: string, module?: number) => void;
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
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachPrompt, setCoachPrompt] = useState("");
  function requestCoach(prompt = "", module?: number) {
    if (module !== undefined) setActiveModule(module);
    setCoachPrompt(prompt);
    setCoachOpen(true);
  }
  const key = `equityed-classroom-demo-v1:${userId}`;
  useEffect(() => {
    if (guest) {
      setReady(true);
      return;
    }
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = savedSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          const { education: savedEducation, ...savedDemo } = parsed.data;
          setEducation(savedEducation);
          // Explicitly construct optional properties for exactOptionalPropertyTypes.
          setState({
            ...savedDemo,
            orders: parsed.data.orders.map(({ fillPrice, reason, radar, review, ...order }) => ({
              ...order,
              ...(fillPrice === undefined ? {} : { fillPrice }),
              ...(reason === undefined ? {} : { reason }),
              ...(radar === undefined ? {} : { radar }),
              ...(review === undefined ? {} : { review }),
            })),
          });
        }
      }
    } catch {
      /* A blocked or corrupt local store starts a fresh demo. */
    }
    setReady(true);
  }, [key, guest]);
  useEffect(() => {
    if (!ready || guest) return;
    try {
      localStorage.setItem(key, JSON.stringify({ ...state, education }));
    } catch {
      /* The current demo remains usable without persistence. */
    }
  }, [key, ready, state, education, guest]);
  return (
    <DemoContext.Provider
      value={{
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
        coachOpen,
        setCoachOpen,
        coachPrompt,
        requestCoach,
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
